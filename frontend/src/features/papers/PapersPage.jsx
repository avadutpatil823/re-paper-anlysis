import { Alert, LinearProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { StatusPill } from '../../components/StatusPill.jsx';
import { getPapers } from '../../services/dashboardApi.js';

export function PapersPage() {
  const { data = [], isLoading, isError } = useQuery({ queryKey: ['papers'], queryFn: getPapers });

  return (
    <>
      <SectionHeader title="Paper Library" description="Browse uploaded papers, processing state, and local metadata." />
      {isLoading && <LinearProgress className="mb-4" />}
      {isError && <Alert severity="warning" className="mb-4">Could not load papers from the backend.</Alert>}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-[1.5fr_1fr_0.7fr_0.7fr] gap-4 border-b border-slate-200 px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>Title</span>
          <span>File</span>
          <span>Pages</span>
          <span>Status</span>
        </div>
        {data.length === 0 && <p className="p-4 text-sm text-slate-500 dark:text-slate-400">No papers found.</p>}
        {data.map((paper) => (
          <div key={paper.id} className="grid grid-cols-[1.5fr_1fr_0.7fr_0.7fr] gap-4 border-b border-slate-100 px-4 py-4 text-sm last:border-0 dark:border-slate-800">
            <span className="truncate font-semibold text-slate-950 dark:text-white">{paper.title}</span>
            <span className="truncate text-slate-500 dark:text-slate-400">{paper.originalFilename}</span>
            <span>{paper.pageCount}</span>
            <StatusPill tone={paper.processingStatus === 'READY' ? 'ready' : 'warning'}>{paper.processingStatus}</StatusPill>
          </div>
        ))}
      </section>
    </>
  );
}

