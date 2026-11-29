"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/lib/site";

const noop = () => () => {};
function berlinDay(): number {
  const d = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Berlin" }).format(new Date());
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(d);
}

/** Opening hours with today's row highlighted (client-side, so the page itself stays static). */
export function OpeningHours({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const today = useSyncExternalStore(noop, berlinDay, () => -1);
  const muted = tone === "light" ? "text-white/70" : "text-muted";
  return (
    <dl className="space-y-1.5">
      {site.hours.map((h) => {
        const isToday = (h.dayIdx as readonly number[]).includes(today);
        return (
          <div key={h.days} className={`flex justify-between gap-4 ${isToday ? "font-medium" : ""}`}>
            <dt className={isToday ? "" : muted}>
              {h.days}
              {isToday && " "}
              {isToday && <span className={`ml-2 rounded px-1.5 py-0.5 text-[0.7rem] font-medium uppercase ${tone === "light" ? "bg-white text-slate" : "bg-slate text-white"}`}>Heute</span>}
            </dt>
            <dd className="num text-right">{h.time}</dd>
          </div>
        );
      })}
    </dl>
  );
}
