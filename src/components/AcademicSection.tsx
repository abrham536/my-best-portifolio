import React from "react";
import { BookOpen } from "lucide-react";
import { ACADEMIC_MILESTONES } from "@/data/portfolio";

export default function AcademicSection() {
  return (
    <section id="academic" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Academic Background
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Education &amp; Applied Research
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            As a 4th-year Computer Science student, my projects bridge theoretical coursework with
            practical challenges in agriculture (CNN crop disease detection), transport safety (ML
            prediction), regional logistics (North Shewa essential goods distribution), and campus
            governance (Debre Berhan University Student Union elections).
          </p>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {ACADEMIC_MILESTONES.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  {item.period}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {item.institution}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.details}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
