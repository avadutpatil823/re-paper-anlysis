import {
  Alert,
  Button,
  Chip,
  IconButton,
  LinearProgress,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  BarChart2,
  CheckCircle,
  CheckSquare,
  Code,
  Compass,
  Copy,
  Cpu,
  Database,
  Download,
  FileText,
  Grid,
  HelpCircle,
  Layers,
  Lightbulb,
  List as ListIcon,
  Printer,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { generateAnalysis } from '../../services/aiApi.js';
import { getPapers } from '../../services/dashboardApi.js';
import { copyToClipboard, downloadMarkdown } from '../../utils/exportUtils.js';
import { downloadPdfDocument } from '../../utils/pdfExportUtils.js';

const analysisSchema = [
  { key: 'executiveSummary', label: 'Executive Summary', icon: Sparkles, color: 'from-amber-500 to-orange-500' },
  { key: 'detailedSummary', label: 'Detailed Summary', icon: FileText, color: 'from-blue-500 to-indigo-500' },
  { key: 'objectives', label: 'Research Objectives', icon: Target, color: 'from-emerald-500 to-teal-500' },
  { key: 'methodology', label: 'Methodology & Architecture', icon: Layers, color: 'from-purple-500 to-violet-500' },
  { key: 'datasetUsed', label: 'Dataset Specifications', icon: Database, color: 'from-cyan-500 to-blue-500' },
  { key: 'algorithms', label: 'Algorithms & Models', icon: Cpu, color: 'from-pink-500 to-rose-500' },
  { key: 'experimentalSetup', label: 'Experimental Setup', icon: Compass, color: 'from-sky-500 to-indigo-500' },
  { key: 'results', label: 'Key Results & Findings', icon: CheckCircle, color: 'from-teal-500 to-emerald-500' },
  { key: 'performanceMetrics', label: 'Performance Metrics', icon: BarChart2, color: 'from-violet-500 to-purple-500' },
  { key: 'advantages', label: 'Advantages & Strengths', icon: Zap, color: 'from-amber-500 to-yellow-500' },
  { key: 'limitations', label: 'Limitations & Weaknesses', icon: AlertCircle, color: 'from-rose-500 to-red-500' },
  { key: 'researchGap', label: 'Identified Research Gap', icon: HelpCircle, color: 'from-fuchsia-500 to-pink-500' },
  { key: 'futureWork', label: 'Future Scope & Direction', icon: Lightbulb, color: 'from-blue-500 to-cyan-500' },
  { key: 'novelContributions', label: 'Novel Contributions', icon: CheckSquare, color: 'from-emerald-500 to-teal-500' },
  { key: 'keywords', label: 'Keywords & Concepts', icon: Code, color: 'from-slate-600 to-slate-800' },
  { key: 'conclusion', label: 'Conclusion', icon: Sparkles, color: 'from-indigo-600 to-purple-600' },
];

function parseBulletItems(text) {
  if (!text) return [];
  if (Array.isArray(text)) return text;

  // Split by line breaks or bullet markers
  const lines = String(text)
    .split(/(?:\r?\n)+|(?:;\s+)|(?:\s*[-*•]\s+)/)
    .map((l) => l.trim().replace(/^[-*•\d+.]\s*/, ''))
    .filter((l) => l.length > 0);

  return lines.length > 0 ? lines : [String(text)];
}

export function AnalysisPage() {
  const [paperId, setPaperId] = useState('');
  const [layoutMode, setLayoutMode] = useState('grid'); // 'grid' | 'detailed'
  const [toastMessage, setToastMessage] = useState('');

  const { data: papers = [] } = useQuery({ queryKey: ['papers'], queryFn: getPapers });
  const selectedPaper = papers.find((p) => String(p.id) === String(paperId));

  const mutation = useMutation({ mutationFn: () => generateAnalysis(Number(paperId)) });

  const sections = mutation.data?.sections || {};

  const totalWords = useMemo(() => {
    return Object.values(sections)
      .join(' ')
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
  }, [sections]);

  function handleCopySection(label, content) {
    copyToClipboard(`${label}:\n${content}`).then(() => {
      setToastMessage(`Copied ${label} to clipboard!`);
    });
  }

  function handleExportMarkdown() {
    if (!sections || !selectedPaper) return;
    const md = `# Detailed Research Paper Analysis: ${selectedPaper.title}\n\n` +
      analysisSchema
        .map(({ key, label }) => `## ${label}\n${sections[key] || 'N/A'}`)
        .join('\n\n');
    downloadMarkdown(md, `${selectedPaper.title}_detailed_analysis.md`);
    setToastMessage('Exported Detailed Analysis to Markdown!');
  }

  async function handlePrintPdf() {
    if (!sections || !selectedPaper) return;
    const items = analysisSchema.map(({ key, label }) => ({
      label,
      content: sections[key] || 'Not specified in paper.',
    }));
    await downloadPdfDocument({
      title: 'Paper Analysis Summary',
      paperTitle: selectedPaper.title,
      date: new Date().toLocaleDateString(),
      sections: items,
      filename: `${selectedPaper.title}_analysis.pdf`,
    });
    setToastMessage('Downloaded Analysis PDF directly to your device!');
  }

  return (
    <>
      <SectionHeader
        title="Research Paper Analysis"
        description="Generate comprehensive, multi-paragraph, source-grounded academic evaluations."
        action={
          <div className="flex items-center gap-2">
            {mutation.data?.sections && (
              <>
                <Button
                  variant="outlined"
                  startIcon={<Download size={16} />}
                  onClick={handleExportMarkdown}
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
              startIcon={<Sparkles size={18} />}
              variant="contained"
              disabled={!paperId || mutation.isPending}
              onClick={() => mutation.mutate()}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 700,
                boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.35)',
              }}
            >
              {mutation.isPending ? 'Analyzing Paper with AI...' : 'Generate In-Depth Analysis'}
            </Button>
          </div>
        }
      />

      {/* Paper Selector Card */}
      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <TextField
              label="Select Research Paper"
              select
              fullWidth
              size="small"
              value={paperId}
              onChange={(e) => setPaperId(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
            >
              {papers.map((paper) => (
                <MenuItem key={paper.id} value={paper.id}>
                  {paper.title} ({paper.pageCount || '?'} pages)
                </MenuItem>
              ))}
            </TextField>
          </div>

          {selectedPaper && (
            <div className="flex items-center gap-2">
              <Chip
                label={`${selectedPaper.pageCount || 1} Pages`}
                size="small"
                color="primary"
                variant="outlined"
                sx={{ fontWeight: 600, fontSize: '0.75rem' }}
              />
              {totalWords > 0 && (
                <Chip
                  label={`~${totalWords} Words Analysis`}
                  size="small"
                  color="success"
                  sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                />
              )}
            </div>
          )}
        </div>
      </section>

      {/* Analysis Controls & View Mode Toggle */}
      {mutation.data?.sections && (
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Chip
              label="16 Academic Parameters Evaluated"
              size="small"
              color="primary"
              sx={{ fontWeight: 700, fontSize: '0.75rem' }}
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800/60">
            <Tooltip title="Grid Card View">
              <IconButton
                size="small"
                onClick={() => setLayoutMode('grid')}
                color={layoutMode === 'grid' ? 'primary' : 'default'}
                sx={{ borderRadius: '6px' }}
              >
                <Grid size={16} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Detailed Reading View">
              <IconButton
                size="small"
                onClick={() => setLayoutMode('detailed')}
                color={layoutMode === 'detailed' ? 'primary' : 'default'}
                sx={{ borderRadius: '6px' }}
              >
                <ListIcon size={16} />
              </IconButton>
            </Tooltip>
          </div>
        </div>
      )}

      {mutation.isPending && (
        <div className="my-10 text-center">
          <LinearProgress className="mb-3 rounded-full" />
          <p className="text-xs font-semibold text-slate-500 animate-pulse">
            Neural Engine is processing 35,000 text characters across all pages to build an in-depth academic analysis...
          </p>
        </div>
      )}

      {mutation.isError && (
        <Alert severity="error" className="mb-6">
          Analysis failed. Please make sure the paper is processed and backend is active.
        </Alert>
      )}

      {!mutation.data?.sections && !mutation.isPending && (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-800">
          <Sparkles className="mx-auto mb-3 h-10 w-10 text-indigo-400 opacity-70" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Select a paper above and click <span className="font-bold text-indigo-600">Generate In-Depth Analysis</span>.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Produces extensive multi-paragraph summaries, numerical metric extractions, algorithmic breakdowns, and research gaps.
          </p>
        </div>
      )}

      {/* Render 16 Analysis Parameters */}
      {mutation.data?.sections && (
        <div
          className={
            layoutMode === 'grid'
              ? 'grid gap-4 md:grid-cols-2 lg:grid-cols-3'
              : 'space-y-5'
          }
        >
          {analysisSchema.map(({ key, label, icon: Icon, color }) => {
            const rawText = sections[key] || '';
            const items = parseBulletItems(rawText);
            const hasContent = Boolean(rawText && rawText.trim() !== 'Not specified in the paper.');

            return (
              <div
                key={key}
                className={`group relative flex flex-col justify-between rounded-xl border p-5 transition-all duration-200 ${
                  hasContent
                    ? 'border-slate-200 bg-white shadow-sm hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                    : 'border-slate-200/60 bg-slate-50/50 opacity-75 dark:border-slate-800/60 dark:bg-slate-900/40'
                }`}
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr ${color} text-white shadow-sm`}
                      >
                        <Icon size={16} />
                      </div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                        {label}
                      </h3>
                    </div>

                    {hasContent && (
                      <Tooltip title="Copy Section">
                        <IconButton
                          size="small"
                          onClick={() => handleCopySection(label, rawText)}
                          className="opacity-80 group-hover:opacity-100 transition-opacity"
                        >
                          <Copy size={14} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </div>

                  {/* Section Content */}
                  {items.length > 1 ? (
                    <ul className="space-y-2.5 mt-2">
                      {items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                          <span className="flex-1">{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                      {rawText || 'Not specified in the paper.'}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage('')}
        message={toastMessage}
      />
    </>
  );
}
