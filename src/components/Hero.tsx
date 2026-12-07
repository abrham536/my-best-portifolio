import React from "react";
import { ArrowRight, BrainCircuit, Code2, Cpu, Github, GraduationCap, Smartphone } from "lucide-react";
import { CORE_PILLARS, PROFILE } from "@/data/portfolio";

const PILLAR_ICONS: Record<string, React.ReactNode> = {
  cnn: <BrainCircuit className="h-5 w-5 text-emerald-500" />,
  ml: <Cpu className="h-5 w-5 text-cyan-500" />,
  fullstack: <Code2 className="h-5 w-5 text-violet-500" />,
  mobile: <Smartphone className="h-5 w-5 text-amber-500" />,
};

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="bg-grid-pattern absolute inset-0 -z-10" />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {PROFILE.availability}
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12] dark:text-white">
              Hi, I&apos;m <span className="text-emerald-600 dark:text-emerald-400">{PROFILE.name}</span>.
            </h1>

            <p className="mt-4 text-lg font-medium text-slate-700 sm:text-xl dark:text-slate-200">
              {PROFILE.role} &mdash; {PROFILE.headline}
            </p>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-400">
              {PROFILE.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
              >
                Explore Case Studies
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600"
              >
                <Github className="h-4 w-4" />
                GitHub Profile
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70"
              >
                Contact Me
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-emerald-500" />
                {PROFILE.degree} &bull; {PROFILE.university}
              </span>
              <span className="font-mono">github.com/{PROFILE.githubUsername}</span>
            </div>
          </div>

          <div className="lg:col-span-5" id="focus">
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-none">
              <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Academic &amp; Engineering Focus
                  </p>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    4 Core Technical Pillars
                  </h2>
                </div>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  5 Projects
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {CORE_PILLARS.map((pillar) => (
                  <div
                    key={pillar.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition hover:border-emerald-500/40 dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-lg bg-white p-2 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800">
                        {PILLAR_ICONS[pillar.id]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {pillar.title}
                          </h3>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {pillar.short}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
