import {
  Alert,
  Button,
  Checkbox,
  Chip,
  IconButton,
  InputAdornment,
  LinearProgress,
  Menu,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Check,
  CheckSquare,
  Code,
  Copy,
  Download,
  FileCode,
  FileSpreadsheet,
  FileText,
  Grid,
  Printer,
  Scale,
  Search,
  Square,
  Table as TableIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { comparePapers } from '../../services/aiApi.js';
import { getPapers } from '../../services/dashboardApi.js';
import {
  copyToClipboard,
  downloadCsv,
  downloadJson,
  downloadMarkdown,
} from '../../utils/exportUtils.js';
import { downloadPdfDocument } from '../../utils/pdfExportUtils.js';
import { formatCellItems, parseMarkdownTable } from '../../utils/tableParser.js';

export function ComparePage() {
  const [selected, setSelected] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards' | 'raw'
  const [exportMenuAnchor, setExportMenuAnchor] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const { data: papers = [], isLoading: loadingPapers } = useQuery({
    queryKey: ['papers'],
    queryFn: getPapers,
  });

  const mutation = useMutation({
    mutationFn: () => comparePapers(selected),
  });

  const filteredPapers = useMemo(() => {
    if (!searchTerm.trim()) return papers;
    return papers.filter((p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [papers, searchTerm]);

  const parsedData = useMemo(() => {
    const rawMarkdown = mutation.data?.comparisonMarkdown;
    if (!rawMarkdown) return null;
    return parseMarkdownTable(rawMarkdown);
  }, [mutation.data]);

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
    const content = mutation.data?.comparisonMarkdown || '';
    copyToClipboard(content).then((success) => {
      if (success) {
        setToastMessage('Comparison copied to clipboard!');
      }
    });
  }

  function handleExportCsv() {
    if (!parsedData) return;
    downloadCsv(parsedData.headers, parsedData.rows, 'paper_comparison.csv');
    setToastMessage('Downloaded CSV comparison export');
    setExportMenuAnchor(null);
  }

  function handleExportMarkdown() {
    if (!mutation.data?.comparisonMarkdown) return;
    downloadMarkdown(mutation.data.comparisonMarkdown, 'paper_comparison.md');
    setToastMessage('Downloaded Markdown comparison export');
    setExportMenuAnchor(null);
  }

  function handleExportJson() {
    if (!parsedData) return;
    downloadJson(parsedData, 'paper_comparison.json');
    setToastMessage('Downloaded JSON comparison export');
    setExportMenuAnchor(null);
  }

  async function handleExportPdfPrint() {
    if (!parsedData) return;
    const sections = parsedData.rows.map((row) => ({
      label: row[parsedData.headers[0]] || 'Feature',
      content: parsedData.headers.slice(1).map((h) => `${h}:\n${row[h] || 'N/A'}`).join('\n\n'),
    }));
    await downloadPdfDocument({
      title: 'Multi-Paper Comparison Matrix',
      paperTitle: 'Research Papers Comparison',
      date: new Date().toLocaleDateString(),
      sections,
      filename: 'paper_comparison.pdf',
    });
    setToastMessage('Downloaded Comparison PDF directly to your device!');
    setExportMenuAnchor(null);
  }

  return (
    <>
      <SectionHeader
        title="Compare Multiple Papers"
        description="Select papers and generate a high-precision structured comparison table."
        action={
          <div className="flex items-center gap-2">
            {mutation.data?.comparisonMarkdown && (
              <>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<Download size={16} />}
                  onClick={(e) => setExportMenuAnchor(e.currentTarget)}
                  sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
                >
                  Export
                </Button>
                <Menu
                  anchorEl={exportMenuAnchor}
                  open={Boolean(exportMenuAnchor)}
                  onClose={() => setExportMenuAnchor(null)}
                  PaperProps={{
                    elevation: 3,
                    sx: { borderRadius: '12px', minWidth: 180, mt: 1 },
                  }}
                >
                  <MenuItem onClick={handleExportCsv} className="gap-2.5 text-sm font-medium">
                    <FileSpreadsheet size={16} className="text-emerald-600" /> Export CSV (.csv)
                  </MenuItem>
                  <MenuItem onClick={handleExportMarkdown} className="gap-2.5 text-sm font-medium">
                    <FileText size={16} className="text-blue-600" /> Export Markdown (.md)
                  </MenuItem>
                  <MenuItem onClick={handleExportJson} className="gap-2.5 text-sm font-medium">
                    <FileCode size={16} className="text-amber-600" /> Export JSON (.json)
                  </MenuItem>
                  <MenuItem onClick={handleExportPdfPrint} className="gap-2.5 text-sm font-medium">
                    <Printer size={16} className="text-purple-600" /> Save / Print PDF
                  </MenuItem>
                  <MenuItem onClick={handleCopy} className="gap-2.5 text-sm font-medium border-t border-slate-100 dark:border-slate-800">
                    <Copy size={16} className="text-slate-600" /> Copy Raw Text
                  </MenuItem>
                </Menu>
              </>
            )}

            <Button
              startIcon={<Scale size={18} />}
              variant="contained"
              disabled={selected.length < 2 || mutation.isPending}
              onClick={() => mutation.mutate()}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
                boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.35)',
              }}
            >
              {mutation.isPending ? 'Generating...' : `Compare (${selected.length})`}
            </Button>
          </div>
        }
      />

      {/* Paper Selection Panel */}
      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold tracking-wide text-slate-900 dark:text-white uppercase">
              Select Papers to Compare
            </h2>
            <Chip
              label={`${selected.length} selected`}
              size="small"
              color={selected.length >= 2 ? 'primary' : 'default'}
              variant="outlined"
              sx={{ fontWeight: 600, fontSize: '0.75rem' }}
            />
          </div>

          <div className="flex items-center gap-2">
            <TextField
              placeholder="Search papers..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} className="text-slate-400" />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: '100%', sm: '220px' },
                '& .MuiOutlinedInput-root': { borderRadius: '8px' },
              }}
            />
            {papers.length > 0 && (
              <Button
                size="small"
                variant="text"
                onClick={handleSelectAll}
                startIcon={selected.length === papers.length ? <CheckSquare size={16} /> : <Square size={16} />}
                sx={{ textTransform: 'none', textWrap: 'nowrap', fontWeight: 600 }}
              >
                {selected.length === papers.length ? 'Deselect All' : 'Select All'}
              </Button>
            )}
          </div>
        </div>

        {/* Paper Cards Grid */}
        {loadingPapers ? (
          <LinearProgress className="my-4" />
        ) : filteredPapers.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            No research papers found matching your search.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPapers.map((paper) => {
              const isSelected = selected.includes(paper.id);
              return (
                <div
                  key={paper.id}
                  onClick={() => togglePaper(paper.id)}
                  className={`group relative flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/60 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/30'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700'
                  }`}
                >
                  <Checkbox
                    size="small"
                    checked={isSelected}
                    onChange={() => togglePaper(paper.id)}
                    onClick={(e) => e.stopPropagation()}
                    sx={{ p: 0.5, mt: 0.2 }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {paper.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{paper.pageCount ? `${paper.pageCount} pages` : 'PDF Document'}</span>
                      <span>&bull;</span>
                      <span className="truncate">{paper.originalFilename}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                      <Check size={12} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Comparison Output Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-bold tracking-wide text-slate-900 dark:text-white uppercase">
            Comparison Results
          </h2>

          {mutation.data?.comparisonMarkdown && (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-800/60">
              <Tooltip title="Rich Table View">
                <IconButton
                  size="small"
                  onClick={() => setViewMode('table')}
                  color={viewMode === 'table' ? 'primary' : 'default'}
                  sx={{ borderRadius: '6px' }}
                >
                  <TableIcon size={16} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Side-by-Side Cards View">
                <IconButton
                  size="small"
                  onClick={() => setViewMode('cards')}
                  color={viewMode === 'cards' ? 'primary' : 'default'}
                  sx={{ borderRadius: '6px' }}
                >
                  <Grid size={16} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Raw Markdown View">
                <IconButton
                  size="small"
                  onClick={() => setViewMode('raw')}
                  color={viewMode === 'raw' ? 'primary' : 'default'}
                  sx={{ borderRadius: '6px' }}
                >
                  <Code size={16} />
                </IconButton>
              </Tooltip>
            </div>
          )}
        </div>

        {mutation.isPending && (
          <div className="my-8 text-center">
            <LinearProgress className="mb-3 rounded-full" />
            <p className="mt-2 text-xs font-semibold text-slate-500 animate-pulse">
            Analyzing research papers with Neural Engine and generating structured comparison...
          </p>
        </div>
      )}

      {mutation.isError && (
        <Alert severity="error" className="mb-6">
          Comparison generation failed. Please check backend AI configuration.
        </Alert>
        )}

        {!mutation.data?.comparisonMarkdown && !mutation.isPending && (
          <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-800">
            <Scale className="mx-auto mb-3 h-10 w-10 text-indigo-400 opacity-70" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Select 2 or more research papers above and click <span className="font-bold text-indigo-600">Compare</span>.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Generate side-by-side comparison tables across objectives, methodology, dataset, results, and limitations.
            </p>
          </div>
        )}

        {/* Render Formatted Output */}
        {mutation.data?.comparisonMarkdown && !mutation.isPending && (
          <div>
            {/* 1. Rich Table View */}
            {viewMode === 'table' && parsedData && parsedData.headers.length > 0 && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm dark:border-slate-800">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white dark:bg-slate-950">
                      {parsedData.headers.map((header, idx) => (
                        <th
                          key={idx}
                          className={`p-3.5 font-bold uppercase tracking-wider text-xs border-b border-slate-800 ${
                            idx === 0 ? 'w-48 sticky left-0 bg-slate-900 dark:bg-slate-950 z-10' : ''
                          }`}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900">
                    {parsedData.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="transition-colors hover:bg-indigo-50/30 dark:hover:bg-slate-800/50"
                      >
                        {parsedData.headers.map((header, cIdx) => {
                          const cellValue = row[header] || '';
                          const items = formatCellItems(cellValue);
                          const isCriteria = cIdx === 0;

                          return (
                            <td
                              key={cIdx}
                              className={`p-3.5 align-top ${
                                isCriteria
                                  ? 'sticky left-0 bg-slate-50 dark:bg-slate-900 font-bold text-indigo-950 dark:text-indigo-300 border-r border-slate-200 dark:border-slate-800 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]'
                                  : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {isCriteria ? (
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-100/80 px-2.5 py-1 text-xs font-bold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">
                                  {cellValue}
                                </span>
                              ) : items.length > 1 ? (
                                <ul className="space-y-1.5">
                                  {items.map((item, iIdx) => (
                                    <li key={iIdx} className="flex items-start gap-2 text-xs leading-relaxed">
                                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs leading-relaxed whitespace-pre-wrap">{cellValue}</p>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 2. Side-by-Side Cards View */}
            {viewMode === 'cards' && parsedData && (
              <div className="space-y-4">
                {parsedData.rows.map((row, rIdx) => {
                  const criteriaName = row[parsedData.headers[0]] || `Feature ${rIdx + 1}`;
                  const paperHeaders = parsedData.headers.slice(1);

                  return (
                    <div
                      key={rIdx}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                        {criteriaName}
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {paperHeaders.map((header, pIdx) => (
                          <div
                            key={pIdx}
                            className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
                          >
                            <p className="mb-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                              {header}
                            </p>
                            <div className="text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                              {row[header] || 'Not specified'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. Raw Markdown View */}
            {(viewMode === 'raw' || !parsedData?.headers.length) && (
              <div className="relative rounded-xl border border-slate-200 bg-slate-950 p-4 text-xs font-mono leading-relaxed text-slate-200 dark:border-slate-800">
                <div className="absolute top-3 right-3 flex items-center gap-1">
                  <Tooltip title="Copy Raw Markdown">
                    <IconButton size="small" onClick={handleCopy} sx={{ color: 'white' }}>
                      <Copy size={14} />
                    </IconButton>
                  </Tooltip>
                </div>
                <pre className="overflow-x-auto whitespace-pre-wrap">
                  {mutation.data.comparisonMarkdown}
                </pre>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Feedback Snackbar */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage('')}
        message={toastMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </>
  );
}
