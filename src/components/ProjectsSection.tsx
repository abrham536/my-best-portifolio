"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink, Github, Sparkles } from "lucide-react";
import { PROJECTS, type ProjectCaseStudy, type ProjectCategory } from "@/data/portfolio";
import ProjectModal from "./ProjectModal";

const CATEGORIES: ProjectCategory[] = [
  "All",
  "Deep Learning (CNN)",
  "Machine Learning",
  "Full-Stack Web",
  "Mobile App",
];

const ACCENT_STYLES: Record<ProjectCaseStudy["accent"], string> = {
  emerald:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  violet:
    "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export default function ProjectsSection() {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>("All");
  const [activeProject, setActiveProject] = useState<ProjectCaseStudy | null>(null);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Selected Work &amp; Academic Case Studies
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Featured Projects
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Projects spanning CNN computer vision, predictive machine learning, full-stack web
            systems, mobile app engineering, and interactive frontend architecture. Click any
            project to read the full technical case study.
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects by domain">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {filteredProjects.map((project, index) => (
          <article
            key={project.id}
            className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900/90 ${
              index === 0 && selectedCategory === "All" ? "md:col-span-2" : ""
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium ${
                    ACCENT_STYLES[project.accent]
                  }`}
                >
                  {project.featured && <Sparkles className="h-3 w-3" />}
                  {project.badge}
                </span>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  {project.status}
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                {project.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                {project.subtitle}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {project.summary}
              </p>

              <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {project.metricsLabel}:{" "}
                </span>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {project.metricsValue}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveProject(project)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400"
              >
                Read Case Study
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/15 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600/25 dark:text-emerald-300"
                  >
                    Live Demo
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-600"
                >
                  <Github className="h-3.5 w-3.5" />
                  Repo
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
