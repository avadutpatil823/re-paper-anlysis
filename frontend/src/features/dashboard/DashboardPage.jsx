import { Alert, Button, LinearProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  FileSearch,
  FileText,
  Layers,
  Scale,
  Sparkles,
  Star,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { getDashboard } from '../../services/dashboardApi.js';

const usageData = [
  { day: 'Mon', tokens: 1200 },
  { day: 'Tue', tokens: 2600 },
  { day: 'Wed', tokens: 1800 },
  { day: 'Thu', tokens: 4200 },
  { day: 'Fri', tokens: 3100 },
  { day: 'Sat', tokens: 5200 },
  { day: 'Sun', tokens: 3900 },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useQuery({ queryKey: ['dashboard'], queryFn: getDashboard });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Research Workspace"
        description="Monitor uploads, favorites, paper evaluation metrics, and AI compute capacity."
      />

      {isLoading && <LinearProgress className="rounded-full" />}
      {isError && (
        <Alert severity="warning">
          Backend server is initializing. Please verify Spring Boot status on port 8080.
        </Alert>
      )}

      {/* Modern Hero Banner Card */}
      <section className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl lg:p-8">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute -bottom-12 right-36 h-48 w-48 rounded-full bg-purple-600/20 blur-2xl" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300 backdrop-blur-md">
            <Sparkles size={13} className="text-amber-400 animate-pulse" />
            <span>Neural Academic Research Hub</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl text-white">
            Accelerate your literature reviews and paper analysis.
          </h1>

          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            Upload PDF research papers, extract 16-parameter academic evaluations, run multi-paper matrix comparisons, and export publication-ready documents.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button
              variant="contained"
              startIcon={<UploadCloud size={18} />}
              onClick={() => navigate('/upload')}
              sx={{
                borderRadius: '10px',
                px: 3,
                py: 1,
                fontWeight: 700,
                textTransform: 'none',
                bgcolor: '#4f46e5',
                boxShadow: '0 4px 20px 0 rgba(79, 70, 229, 0.4)',
                '&:hover': { bgcolor: '#4338ca' },
              }}
            >
              Upload Papers
            </Button>

            <Button
              variant="outlined"
              startIcon={<Sparkles size={18} />}
              onClick={() => navigate('/analysis')}
              sx={{
                borderRadius: '10px',
                px: 3,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                color: '#ffffff',
                borderColor: 'rgba(255, 255, 255, 0.25)',
                '&:hover': { borderColor: '#ffffff', bgcolor: 'rgba(255, 255, 255, 0.08)' },
              }}
            >
              Run Analysis
            </Button>

            <Button
              variant="text"
              endIcon={<ArrowRight size={16} />}
              onClick={() => navigate('/compare')}
              sx={{
                borderRadius: '10px',
                px: 2,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                color: '#cbd5e1',
                '&:hover': { color: '#ffffff' },
              }}
            >
              Compare Matrix
            </Button>
          </div>
        </div>
      </section>

      {/* 4 Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Uploaded Papers"
          value={data?.totalUploadedPapers ?? 0}
          detail="Indexed in Database"
          icon={BookOpen}
          gradient="from-indigo-500 to-blue-600"
        />
        <MetricCard
          label="Starred Favorites"
          value={data?.favoritePapers ?? 0}
          detail="Key Saved Papers"
          icon={Star}
          gradient="from-amber-500 to-orange-500"
        />
        <MetricCard
          label="Completed Analyses"
          value={data?.analysisHistoryCount ?? 0}
          detail="Structured Reports"
          icon={FileText}
          gradient="from-emerald-500 to-teal-600"
        />
        <MetricCard
          label="Analysis Compute"
          value={data?.totalAiTokens ?? 0}
          detail="Compute Capacity"
          icon={Zap}
          gradient="from-purple-500 to-pink-600"
        />
      </div>

      {/* Charts & Quick Access Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Chart */}
        <section className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Compute Activity Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily academic analysis and retrieval tokens processed.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={usageData}>
                <defs>
                  <linearGradient id="tokens" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <RechartsTooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="tokens" stroke="#6366f1" fill="url(#tokens)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Feature Shortcuts Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            Quick AI Tools
          </h2>

          <div className="space-y-3">
            <ShortcutItem
              title="Literature Review"
              description="Synthesize findings across multi-paper sets"
              icon={Layers}
              onClick={() => navigate('/literature-review')}
            />
            <ShortcutItem
              title="Citation Generator"
              description="APA, IEEE, MLA, BibTeX references"
              icon={FileSearch}
              onClick={() => navigate('/citations')}
            />
            <ShortcutItem
              title="Multi-Paper Compare"
              description="Structured side-by-side feature matrix"
              icon={Scale}
              onClick={() => navigate('/compare')}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function MetricCard({ label, value, detail, icon: Icon, gradient }) {
  return (
    <div className="card-hover relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
          <p className="mt-1 text-[11px] font-medium text-slate-400">{detail}</p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr ${gradient} text-white shadow-md`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function ShortcutItem({ title, description, icon: Icon, onClick }) {
  return (
    <div
      onClick={onClick}
      className="group flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 p-3 transition-all hover:border-slate-200 hover:bg-slate-100 dark:border-slate-800/60 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
          <Icon size={16} />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-900 dark:text-white">{title}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{description}</p>
        </div>
      </div>
      <ArrowRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
    </div>
  );
}
