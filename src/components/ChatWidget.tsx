"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Msg = { role: "user" | "assistant"; text: string };

const STORE = "ag-chat";
const MAX = 600;
const suggestions = ["Welche Autos haben Sie unter 15.000 €?", "Wann haben Sie geöffnet?", "Wie läuft der Ankauf ab?", "Kann ich finanzieren?"];

/* ---------- tiny, safe formatter: **bold**, "- " lists, internal links ---------- */

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((\/[^\s)]*)\)|(\/(?:fahrzeuge|ankauf|kontakt|finanzierung|garantie)(?:\/[a-z0-9-]+)?)/gi;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${key}-${i++}`;
    if (m[1]) out.push(<strong key={k} className="font-semibold">{m[1]}</strong>);
    else {
      const href = m[3] ?? m[4];
      const label = m[2] ?? (href.startsWith("/fahrzeuge/") ? "Fahrzeug ansehen" : href);
      out.push(
        <Link key={k} href={href} className="font-medium text-accent-hover underline underline-offset-2 hover:text-accent">
          {label}
        </Link>,
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function Formatted({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (!list.length) return;
    blocks.push(
      <ul key={`l${k}`} className="my-1.5 space-y-1">
        {list.map((li, j) => (
          <li key={j} className="flex gap-2">
            <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
            <span>{inline(li, `l${k}-${j}`)}</span>
          </li>
        ))}
      </ul>,
    );
    list = [];
  };
  text.split("\n").forEach((line, k) => {
    const t = line.trim();
    const bullet = /^[-*•]\s+(.*)$/.exec(t);
    if (bullet) return void list.push(bullet[1]);
    flush(k);
    if (t) blocks.push(<p key={k} className="[&+p]:mt-2">{inline(t, `p${k}`)}</p>);
  });
  flush(-1);
  return <>{blocks.map((b, i) => <Fragment key={i}>{b}</Fragment>)}</>;
}

/* ---------- widget ---------- */

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // On phones the panel covers the page: close it when a link in the chat opens another page.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.matchMedia("(max-width: 639px)").matches) setOpen(false);
  }, [pathname]);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(saved)) setMessages(saved.slice(-30));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      if (messages.length) sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-30)));
      else sessionStorage.removeItem(STORE);
    } catch {
      /* ignore */
    }
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages]);

  const close = useCallback(() => {
    setOpen(false);
    launcher.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => field.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  async function send(textArg?: string) {
    const text = (textArg ?? input).trim();
    if (!text || busy) return;
    if (text.length > MAX) return setError(`Bitte maximal ${MAX} Zeichen.`);
    setError(null);
    setInput("");
    const history: Msg[] = [...messages, { role: "user", text }];
    setMessages([...history, { role: "assistant", text: "" }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12) }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Der Assistent ist gerade nicht erreichbar.");
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", text: acc }]);
      }
      if (!acc.trim()) throw new Error("Keine Antwort erhalten. Bitte versuchen Sie es erneut.");
    } catch (err) {
      setMessages(history);
      setError(err instanceof Error ? err.message : "Etwas ist schiefgelaufen.");
    } finally {
      setBusy(false);
    }
  }

  const reset = () => {
    setMessages([]);
    setError(null);
    field.current?.focus();
  };

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="KI-Assistenten öffnen"
        title="KI-Assistent"
        className={`group fixed bottom-5 right-5 z-40 grid h-16 w-16 place-items-center sm:h-[4.4rem] sm:w-[4.4rem] rounded-full bg-[#23262f] shadow-[0_18px_40px_-14px_rgb(17_19_26/0.7),inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-white/10 transition-[transform,opacity,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-14px_rgb(17_19_26/0.75)] motion-reduce:transition-none ${
          open ? "pointer-events-none translate-y-4 opacity-0" : ""
        }`}
      >
        {!open && (
          <>
            <span className="ai-ring pointer-events-none absolute inset-0 rounded-full" aria-hidden="true" />
            <span className="ai-ring ai-ring-late pointer-events-none absolute inset-0 rounded-full" aria-hidden="true" />
          </>
        )}
        <AiFace className="h-14 w-14 sm:h-[3.85rem] sm:w-[3.85rem]" alive={!open} />
      </button>

      <div
        className={`fixed inset-0 z-[60] bg-[#11131a]/35 transition-opacity duration-300 motion-reduce:transition-none ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={close}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-[61] flex w-full flex-col bg-white shadow-[-30px_0_60px_-30px_rgb(17_19_26/0.5)] transition-transform duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:w-[420px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="bg-deep relative flex items-center gap-3 px-5 py-4 text-white">
          <AiFace className="h-10 w-10" />
          <div className="min-w-0 flex-1">
            <h2 id="chat-title" className="text-[1.2rem] leading-tight text-white" style={{ fontFamily: "var(--font-didot), Didot, 'Bodoni 72', serif" }}>
              Ihr Assistent
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button type="button" onClick={reset} aria-label="Neuer Chat" title="Neuer Chat" className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.07] text-white/85 ring-1 ring-white/10 transition-colors hover:bg-white/[0.16] hover:text-white">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 11a8 8 0 1 0-2.3 5.7" />
                  <path d="M20 4v7h-7" />
                </svg>
              </button>
            )}
            <button type="button" onClick={close} aria-label="Chat schließen" title="Schließen" className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.07] text-white/85 ring-1 ring-white/10 transition-colors hover:bg-white/[0.16] hover:text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
              </svg>
            </button>
          </div>
          <span className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent" aria-hidden="true" />
        </header>

        <div ref={log} className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-6" aria-live="polite">
          <AssistantRow>
            <p>Guten Tag! Wie kann ich Ihnen helfen?</p>
          </AssistantRow>
          {messages.length === 0 && (
            <div className="space-y-2 pl-10">
              <p className="pb-1 text-[0.75rem] text-muted">Beliebte Fragen</p>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="group flex w-full items-center justify-between gap-3 rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-left text-[0.86rem] text-ink shadow-[0_1px_2px_rgb(17_19_26/0.04)] transition-[border-color,box-shadow,color] hover:border-accent/60 hover:text-ink hover:shadow-[0_6px_16px_-8px_rgb(232_115_26/0.45)]"
                >
                  {s}
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-muted transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-accent motion-reduce:transition-none" aria-hidden="true">
                    <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ))}
            </div>
          )}
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[82%] whitespace-pre-wrap rounded-[16px] rounded-br-[5px] bg-[#2f3340] px-4 py-2.5 text-[0.9rem] leading-relaxed text-white shadow-[0_6px_16px_-10px_rgb(17_19_26/0.6)]">
                  {m.text}
                </div>
              </div>
            ) : (
              <AssistantRow key={i}>{m.text ? <Formatted text={m.text} /> : <Typing />}</AssistantRow>
            ),
          )}
          {error && (
            <p role="alert" className="ml-10 rounded-[10px] border border-error/25 bg-error/5 px-3.5 py-2.5 text-[0.85rem] text-error">
              {error}
            </p>
          )}
        </div>

        <form
          className="px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div className="flex items-end gap-2 rounded-[14px] border border-line bg-white p-1.5 pl-2 shadow-[0_8px_24px_-14px_rgb(17_19_26/0.35)] transition-[border-color,box-shadow] focus-within:border-slate/50 focus-within:shadow-[0_10px_28px_-14px_rgb(17_19_26/0.45)]">
            <label htmlFor="chat-input" className="sr-only">Ihre Frage</label>
            <textarea
              ref={field}
              id="chat-input"
              rows={1}
              value={input}
              maxLength={MAX}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Stellen Sie Ihre Frage …"
              className="max-h-[120px] min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-[0.92rem] outline-none placeholder:text-muted/70"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Senden"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-accent text-white shadow-[0_6px_14px_-6px_rgb(232_115_26/0.8)] transition-[background-color,opacity] hover:bg-accent-hover disabled:opacity-35 disabled:shadow-none"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
          <p className="mt-2.5 whitespace-nowrap text-center text-[0.68rem] leading-snug tracking-[-0.005em] text-muted">
            KI-Antworten unverbindlich. Keine sensiblen Daten eingeben.{" "}
            <Link href="/datenschutz#ki-chat" className="underline underline-offset-2 hover:text-ink">Datenschutz</Link>
            {input.length > MAX - 100 && <span className="num ml-1">({input.length}/{MAX})</span>}
          </p>
        </form>
      </div>
    </>
  );
}

function AssistantRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <AiFace className="mt-0.5 h-7 w-7" small />
      <div className="min-w-0 max-w-[88%] pt-0.5 text-[0.92rem] leading-relaxed text-ink">{children}</div>
    </div>
  );
}

/** Friendly AI assistant face: rounded robot head with orange eyes and antenna, in a dark disc. */
function AiFace({ className = "", small = false, alive = false }: { className?: string; small?: boolean; alive?: boolean }) {
  return (
    <span
      className={`relative grid shrink-0 place-items-center rounded-full ${
        small ? "bg-[#23262f]" : "bg-gradient-to-br from-[#3a3f4f] to-[#1d2028] ring-1 ring-white/15"
      } ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className={`h-[74%] w-[74%] ${alive ? "ai-bob" : ""}`} fill="none">
        <path d="M12 3.2v2.6" stroke="#C9CDD6" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="12" cy="2.9" r="1.3" fill="#E8731A" className={alive ? "ai-pulse" : undefined} />
        <rect x="4" y="6.2" width="16" height="13" rx="4.6" fill="#F4F6F8" />
        <path d="M2.6 11.4v3.2M21.4 11.4v3.2" stroke="#C9CDD6" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="6.3" y="8.6" width="11.4" height="6.4" rx="3.2" fill="#23262F" />
        <g className={alive ? "ai-blink" : undefined}>
          <circle cx="9.5" cy="11.8" r="1.35" fill="#FF9A45" />
          <circle cx="14.5" cy="11.8" r="1.35" fill="#FF9A45" />
        </g>
        <path d="M10 16.9c1.2.75 2.8.75 4 0" stroke="#464B5E" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Typing() {
  return (
    <span className="flex gap-1 py-2" aria-label="Assistent schreibt">
      {[0, 150, 300].map((d) => (
        <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent/70 motion-reduce:animate-none" style={{ animationDelay: `${d}ms` }} />
      ))}
    </span>
  );
}
