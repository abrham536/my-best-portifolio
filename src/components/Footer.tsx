import React from "react";
import { PROFILE } from "@/data/portfolio";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 py-8 dark:border-slate-800/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
        <p>
          &copy; {new Date().getFullYear()} {PROFILE.name}. Built with React &amp; Next.js.
        </p>
        <div className="flex items-center gap-4">
          <a href="#projects" className="hover:text-emerald-500">
            Projects
          </a>
          <a href="#skills" className="hover:text-emerald-500">
            Skills
          </a>
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hover:text-emerald-500"
          >
            GitHub (@{PROFILE.githubUsername})
          </a>
        </div>
      </div>
    </footer>
  );
}
