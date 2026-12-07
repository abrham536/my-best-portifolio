import React from "react";
import { Check } from "lucide-react";
import { SKILL_GROUPS } from "@/data/portfolio";

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="border-y border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-950/40"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="font-mono text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          Technical Capabilities
        </p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Skills &amp; CS Foundations
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          A cross-disciplinary toolkit combining academic computer science rigor with hands-on
          software and machine learning engineering.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
