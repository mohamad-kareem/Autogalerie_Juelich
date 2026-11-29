"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { carImage } from "@/lib/format";
import { ChevronLeft, ChevronRight, CloseIcon, ExpandIcon } from "./Icons";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const list = images.length ? images : [""];
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [full, setFull] = useState(false);

  const go = useCallback(
    (i: number) => {
      const next = (i + list.length) % list.length;
      setIndex(next);
      const el = track.current;
      if (el) el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [list.length],
  );

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % list.length);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full, list.length]);

  const openFull = () => {
    dialog.current?.showModal();
    setFull(true);
  };
  const closeFull = () => {
    dialog.current?.close();
  };

  return (
    <div>
      <div className="group relative overflow-hidden rounded-[var(--radius-card)] bg-surface">
        <div
          ref={track}
          onScroll={onScroll}
          className="flex aspect-[16/10] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-roledescription="Bildergalerie"
          aria-label={`Fotos: ${title}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(index + 1);
            if (e.key === "ArrowLeft") go(index - 1);
          }}
        >
          {list.map((src, i) => (
            <button
              type="button"
              key={i}
              onClick={openFull}
              className="relative h-full w-full shrink-0 snap-center cursor-zoom-in"
              aria-label={`Foto ${i + 1} von ${list.length} vergrößern`}
              tabIndex={-1}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={carImage(src, 1024)}
                srcSet={src ? `${carImage(src, 640)} 640w, ${carImage(src, 1024)} 1024w, ${carImage(src, 1600)} 1600w` : undefined}
                sizes="(min-width: 1024px) 760px, 100vw"
                alt={`${title}, Foto ${i + 1} von ${list.length}`}
                width={1024}
                height={768}
                loading={i === 0 ? "eager" : "lazy"}
                fetchPriority={i === 0 ? "high" : "auto"}
                decoding="async"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>

        {list.length > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Vorheriges Foto" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
              <ChevronLeft />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Nächstes Foto" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow transition hover:bg-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100">
              <ChevronRight />
            </button>
          </>
        )}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-medium text-white num" aria-live="polite">
          {index + 1} / {list.length}
        </div>
        <button type="button" onClick={openFull} aria-label="Vollbild" className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-white">
          <ExpandIcon className="h-4 w-4" />
        </button>
      </div>

      {list.length > 1 && (
        <ul className="mt-2 hidden grid-cols-8 gap-1.5 md:grid" aria-label="Vorschaubilder">
          {list.slice(0, 12).map((src, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Foto ${i + 1} anzeigen`}
                aria-current={i === index}
                className={`block aspect-[4/3] w-full overflow-hidden rounded-md border-2 transition ${i === index ? "border-accent" : "border-transparent opacity-75 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={carImage(src, 360)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        onClose={() => {
          setFull(false);
          go(index);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 p-0 backdrop:bg-ink/80"
        aria-label={`Fotos: ${title}`}
      >
        {full && (
          <div className="relative flex h-full w-full items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={carImage(list[index], 1600)} alt={`${title}, Foto ${index + 1} von ${list.length}`} className="max-h-full max-w-full object-contain" />
            <button type="button" onClick={closeFull} aria-label="Vollbild schließen" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
              <CloseIcon />
            </button>
            {list.length > 1 && (
              <>
                <button type="button" onClick={() => setIndex((index - 1 + list.length) % list.length)} aria-label="Vorheriges Foto" className="absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
                  <ChevronLeft />
                </button>
                <button type="button" onClick={() => setIndex((index + 1) % list.length)} aria-label="Nächstes Foto" className="absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25">
                  <ChevronRight />
                </button>
              </>
            )}
            <p className="num absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/80">{index + 1} / {list.length}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
