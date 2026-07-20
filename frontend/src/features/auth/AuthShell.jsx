import { CheckCircle2, Shield, Sparkles } from 'lucide-react';

export function AuthShell({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white lg:grid-cols-[1.1fr_0.9fr]">
      {/* Left Vibrant Luminous Panel */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 text-white lg:block">
        {/* Glowing Luminous Background Spheres */}
        <div className="absolute -left-10 -top-10 h-96 w-96 rounded-full bg-blue-400/30 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-pink-400/25 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 h-64 w-64 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          {/* Brand Header */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-xl shadow-indigo-900/30">
              <Sparkles size={24} />
            </div>
            <div>
              <p className="font-heading text-lg font-extrabold tracking-tight text-white">
                Intelligent Research Paper Analyzer
              </p>
              <p className="text-xs font-medium text-indigo-100">
                Academic AI Research Workspace
              </p>
            </div>
          </div>

          {/* Hero Pitch */}
          <div className="max-w-xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
              <Shield size={13} className="text-emerald-300" />
              <span>Encrypted Academic Workspace</span>
            </div>

            <h1 className="font-heading text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Read, evaluate, compare, and export research papers.
            </h1>

            <p className="text-sm leading-relaxed text-indigo-100">
              Upload PDF documents, extract 16-parameter academic evaluations, run multi-paper side-by-side matrix comparisons, and export publication-ready documents.
            </p>

            <ul className="space-y-2.5 pt-2 text-xs font-semibold text-white">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                <span>16-Parameter In-Depth Academic Evaluations</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                <span>Direct Automatic PDF & Word (.docx) Exporters</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 size={16} className="text-emerald-300 shrink-0" />
                <span>Source-Grounded Paper Q&A with Page Citations</span>
              </li>
            </ul>
          </div>

          {/* Bottom Feature Badges */}
          <div className="grid grid-cols-3 gap-3 text-center text-xs font-bold text-white">
            <span className="rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md transition-colors hover:bg-white/20">
              Encrypted Workspace
            </span>
            <span className="rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md transition-colors hover:bg-white/20">
              Research Repository
            </span>
            <span className="rounded-xl border border-white/20 bg-white/10 p-3.5 backdrop-blur-md transition-colors hover:bg-white/20">
              Semantic Intelligence
            </span>
          </div>
        </div>
      </section>

      {/* Right Form Section */}
      <section className="relative flex items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-2xl border border-slate-200/90 bg-white/95 p-8 shadow-2xl shadow-indigo-500/10 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6">
            <h2 className="font-heading text-2xl font-extrabold tracking-normal text-slate-900 dark:text-white">
              {title}
            </h2>
            <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
