import {
  Alert,
  Button,
  Checkbox,
  Chip,
  IconButton,
  LinearProgress,
  Snackbar,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Check,
  CheckSquare,
  Copy,
  Download,
  Library,
  Printer,
  Search,
  Square,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { generateLiteratureReview } from '../../services/aiApi.js';
import { getPapers } from '../../services/dashboardApi.js';
import { copyToClipboard, downloadMarkdown, printPdf } from '../../utils/exportUtils.js';

export function LiteratureReviewPage() {
  const [selected, setSelected] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const { data: papers = [] } = useQuery({ queryKey: ['papers'], queryFn: getPapers });

  const mutation = useMutation({ mutationFn: () => generateLiteratureReview(selected) });

  const filteredPapers = useMemo(() => {
    if (!searchTerm.trim()) return papers;
    return papers.filter((p) => p.title.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [papers, searchTerm]);

  function togglePaper(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleSelectAll() {
    if (selected.length === papers.length) {
      setSelected([]);
    } else {
      setSelected(papers.map((p) => p.id));
    }
  }

  function handleCopy() {
    if (!mutation.data?.reviewMarkdown) return;
    copyToClipboard(mutation.data.reviewMarkdown).then(() => {
      setToastMessage('Literature review copied to clipboard!');
    });
  }

  function handleExportMd() {
    if (!mutation.data?.reviewMarkdown) return;
    downloadMarkdown(mutation.data.reviewMarkdown, 'literature_review.md');
    setToastMessage('Exported Literature Review to Markdown!');
  }

  function handlePrintPdf() {
    if (!mutation.data?.reviewMarkdown) return;
    printPdf(
      ['Section', 'Literature Review Synthesis'],
      [{ Section: 'Full Synthesis', 'Literature Review Synthesis': mutation.data.reviewMarkdown }],
      'Synthesized Literature Review'
    );
  }

  return (
    <>
      <SectionHeader
        title="Literature Review Generator"
        description="Synthesize multiple research papers into a structured academic review."
        action={
          <div className="flex items-center gap-2">
            {mutation.data?.reviewMarkdown && (
              <>
                <Button
                  variant="outlined"
                  startIcon={<Download size={16} />}
                  onClick={handleExportMd}
                  sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                >
                  Export MD
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<Printer size={16} />}
                  onClick={handlePrintPdf}
                  sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                >
                  Save PDF
                </Button>
              </>
            )}

            <Button
              startIcon={<Library size={18} />}
              variant="contained"
              disabled={selected.length === 0 || mutation.isPending}
              onClick={() => mutation.mutate()}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 700,
                boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.35)',
              }}
            >
              {mutation.isPending ? 'Synthesizing...' : `Generate Review (${selected.length})`}
            </Button>
          </div>
        }
      />

      {/* Paper Selection Panel */}
      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Select Papers to Include
            </h2>
            <Chip
              label={`${selected.length} selected`}
              size="small"
              color={selected.length > 0 ? 'primary' : 'default'}
              variant="outlined"
              sx={{ fontWeight: 600, fontSize: '0.75rem' }}
            />
          </div>

          <div className="flex items-center gap-2">
            <TextField
              placeholder="Filter papers..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                width: { xs: '100%', sm: '200px' },
                '& .MuiOutlinedInput-root': { borderRadius: '8px' },
              }}
            />
            <Button
              size="small"
              variant="text"
              onClick={handleSelectAll}
              startIcon={selected.length === papers.length ? <CheckSquare size={16} /> : <Square size={16} />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {selected.length === papers.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPapers.map((paper) => {
            const isSelected = selected.includes(paper.id);

            return (
              <div
                key={paper.id}
                onClick={() => togglePaper(paper.id)}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/60 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/30'
                    : 'border-slate-200 bg-slate-50/40 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <Checkbox
                  size="small"
                  checked={isSelected}
                  onChange={() => togglePaper(paper.id)}
                  onClick={(e) => e.stopPropagation()}
                  sx={{ p: 0.5 }}
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-semibold text-slate-900 dark:text-white">
                    {paper.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {paper.pageCount || '?'} pages &bull; {paper.originalFilename}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Review Output */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            Synthesized Review Output
          </h2>

          {mutation.data?.reviewMarkdown && (
            <Tooltip title="Copy Review">
              <IconButton size="small" onClick={handleCopy}>
                <Copy size={16} />
              </IconButton>
            </Tooltip>
          )}
        </div>

        {mutation.isPending && (
          <div className="my-8 text-center">
            <LinearProgress className="mb-3 rounded-full" />
            <p className="text-xs font-semibold text-slate-500 animate-pulse">
              Synthesizing Introduction, Related Work, Comparison, Research Gap, and Future Scope...
            </p>
          </div>
        )}

        {mutation.isError && (
          <Alert severity="error" className="mb-4">
            Literature review generation failed. Please check backend connection.
          </Alert>
        )}

        {mutation.data?.reviewMarkdown ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 text-xs">
            <pre className="whitespace-pre-wrap font-sans">{mutation.data.reviewMarkdown}</pre>
          </div>
        ) : (
          !mutation.isPending && (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-800">
              <Library className="mx-auto mb-3 h-10 w-10 text-indigo-400 opacity-70" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Select papers above and click <span className="font-bold text-indigo-600">Generate Review</span>.
              </p>
            </div>
          )
        )}
      </section>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage('')}
        message={toastMessage}
      />
    </>
  );
}
