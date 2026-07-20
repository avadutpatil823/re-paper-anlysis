import {
  Alert,
  Button,
  Chip,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Snackbar,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FileCode,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Library,
  Printer,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { generateAnalysis, generateCitation, generateLiteratureReview } from '../../services/aiApi.js';
import { getPapers } from '../../services/dashboardApi.js';
import {
  copyToClipboard,
  downloadCsv,
  downloadDocx,
  downloadJson,
  downloadMarkdown,
} from '../../utils/exportUtils.js';
import { downloadPdfDocument, normalizeSectionContent } from '../../utils/pdfExportUtils.js';

const artifactOptions = [
  {
    id: 'analysis',
    title: 'Paper Analysis Summary',
    description: 'Structured 16-section evaluation including methodology, results, and gaps.',
    icon: Sparkles,
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: 'citations',
    title: 'Paper Citations',
    description: 'APA, IEEE, MLA, Chicago, Harvard, and BibTeX citations.',
    icon: FileSearch,
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'literature-review',
    title: 'Literature Review',
    description: 'Synthesized multi-paper review across background, comparison, and future scope.',
    icon: Library,
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'full-report',
    title: 'Comprehensive Research Report',
    description: 'All-in-one export combining paper metadata, executive summary, and citations.',
    icon: BookOpen,
    color: 'from-indigo-500 to-violet-500',
  },
];

const formatOptions = [
  { id: 'pdf', title: 'PDF Document', extension: '.pdf', icon: Printer, badge: 'Auto Direct' },
  { id: 'docx', title: 'Word Document', extension: '.docx', icon: Download, badge: 'Word Doc' },
  { id: 'markdown', title: 'Markdown File', extension: '.md', icon: FileText, badge: 'Formatted' },
  { id: 'json', title: 'JSON Data', extension: '.json', icon: FileCode, badge: 'Raw API' },
  { id: 'csv', title: 'CSV Spreadsheet', extension: '.csv', icon: FileSpreadsheet, badge: 'Data' },
];

const analysisKeys = [
  ['executiveSummary', 'Executive Summary'],
  ['detailedSummary', 'Detailed Summary'],
  ['objectives', 'Research Objectives'],
  ['methodology', 'Methodology & Architecture'],
  ['datasetUsed', 'Dataset Specifications'],
  ['algorithms', 'Algorithms & Models'],
  ['experimentalSetup', 'Experimental Setup'],
  ['results', 'Key Results & Findings'],
  ['performanceMetrics', 'Performance Metrics'],
  ['advantages', 'Advantages & Strengths'],
  ['limitations', 'Limitations & Weaknesses'],
  ['researchGap', 'Identified Research Gap'],
  ['futureWork', 'Future Scope'],
  ['novelContributions', 'Novel Contributions'],
  ['keywords', 'Keywords'],
  ['conclusion', 'Conclusion'],
];

function extractAnalysisSections(rawSections) {
  let map = { ...rawSections };

  if (map.detailedSummary && typeof map.detailedSummary === 'string') {
    const jsonText = map.detailedSummary
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    if (jsonText.includes('{')) {
      const match = jsonText.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          const parsed = JSON.parse(match[0]);
          Object.assign(map, parsed);
        } catch {
          // ignore
        }
      }
    }
  }

  return map;
}

export function ExportPage() {
  const [selectedPaperId, setSelectedPaperId] = useState('');
  const [selectedArtifact, setSelectedArtifact] = useState('analysis');
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [isExporting, setIsExporting] = useState(false);
  const [previewContent, setPreviewContent] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: papers = [], isLoading: loadingPapers } = useQuery({
    queryKey: ['papers'],
    queryFn: getPapers,
  });

  // Auto-select first paper when loaded
  useEffect(() => {
    if (!selectedPaperId && papers.length > 0) {
      setSelectedPaperId(String(papers[0].id));
    }
  }, [papers, selectedPaperId]);

  const selectedPaper = useMemo(
    () => papers.find((p) => String(p.id) === String(selectedPaperId)) || papers[0],
    [papers, selectedPaperId]
  );

  async function handleExport() {
    const targetPaperId = selectedPaperId || (papers.length > 0 ? String(papers[0].id) : '');

    if (!targetPaperId && selectedArtifact !== 'literature-review') {
      setErrorMsg('Please upload and select a paper to export.');
      return;
    }

    setIsExporting(true);
    setErrorMsg('');

    try {
      let exportSections = [];
      let exportText = '';
      const safeTitle = selectedPaper?.title || 'Research Export';
      let filename = `${safeTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_${selectedArtifact}`;

      // 1. Fetch & Normalize content based on artifact type
      if (selectedArtifact === 'analysis') {
        const result = await generateAnalysis(Number(targetPaperId));
        const rawSections = result?.sections || {};
        const parsedMap = extractAnalysisSections(rawSections);

        exportSections = analysisKeys.map(([k, label]) => ({
          label,
          content: normalizeSectionContent(parsedMap[k] || 'Not specified in paper.'),
        }));

        exportText = `# ${safeTitle}\n\n` +
          exportSections.map((s) => `## ${s.label.toUpperCase()}\n${s.content}`).join('\n\n');
      } else if (selectedArtifact === 'citations') {
        const apa = await generateCitation({ paperId: Number(targetPaperId), style: 'APA' });
        const ieee = await generateCitation({ paperId: Number(targetPaperId), style: 'IEEE' });
        const bib = await generateCitation({ paperId: Number(targetPaperId), style: 'BibTex' });

        exportSections = [
          { label: 'APA Citation', content: normalizeSectionContent(apa.citationText || '') },
          { label: 'IEEE Citation', content: normalizeSectionContent(ieee.citationText || '') },
          { label: 'BibTeX Entry', content: normalizeSectionContent(bib.citationText || '') },
        ];

        exportText = `# Citations for: ${safeTitle}\n\n` +
          exportSections.map((s) => `## ${s.label}\n${s.content}`).join('\n\n');
      } else if (selectedArtifact === 'literature-review') {
        const pIds = papers.map((p) => p.id);
        const result = await generateLiteratureReview(pIds.length > 0 ? pIds : [Number(targetPaperId)]);
        const reviewText = result?.reviewMarkdown || '# Literature Review\nNo content generated.';

        const blocks = reviewText.split(/(?=\n#{1,3}\s)/g);
        if (blocks.length > 1) {
          exportSections = blocks
            .map((b) => {
              const lines = b.trim().split('\n');
              const heading = lines[0].replace(/^#{1,3}\s*/, '').trim();
              const body = lines.slice(1).join('\n').trim();
              return {
                label: heading || 'Literature Review Section',
                content: normalizeSectionContent(body || lines[0]),
              };
            })
            .filter((s) => s.content && s.content.trim().length > 0);
        } else {
          exportSections = [
            { label: 'Synthesized Literature Review', content: normalizeSectionContent(reviewText) },
          ];
        }

        exportText = `# Literature Review: ${safeTitle}\n\n` +
          exportSections.map((s) => `## ${s.label}\n${s.content}`).join('\n\n');
      } else {
        // Comprehensive report
        const analysis = await generateAnalysis(Number(targetPaperId));
        const rawSections = analysis?.sections || {};
        const parsedMap = extractAnalysisSections(rawSections);

        const metadataStr = `Title: ${safeTitle}\nFilename: ${selectedPaper?.originalFilename || 'document.pdf'}\nTotal Pages: ${selectedPaper?.pageCount || 1}`;

        exportSections = [
          { label: 'Paper Metadata', content: metadataStr },
          ...analysisKeys.map(([k, label]) => ({
            label,
            content: normalizeSectionContent(parsedMap[k] || 'Not specified in paper.'),
          })),
        ];

        exportText = `# COMPREHENSIVE RESEARCH REPORT\n\n${metadataStr}\n\n` +
          exportSections.map((s) => `### ${s.label.toUpperCase()}\n${s.content}`).join('\n\n');
      }

      setPreviewContent(exportText);

      // 2. Perform File Download based on chosen format
      if (selectedFormat === 'pdf') {
        // Direct Automatic PDF Download via html2pdf.js with high-priority overlay
        await downloadPdfDocument({
          title: artifactOptions.find((a) => a.id === selectedArtifact)?.title || 'Research Artifact',
          paperTitle: safeTitle,
          date: new Date().toLocaleDateString(),
          sections: exportSections,
          filename: `${filename}.pdf`,
        });
        setToastMessage(`Downloaded ${filename}.pdf directly to your device!`);
      } else if (selectedFormat === 'docx') {
        downloadDocx(safeTitle, exportSections, `${filename}.docx`);
        setToastMessage(`Downloaded ${filename}.docx directly to your device!`);
      } else if (selectedFormat === 'markdown') {
        downloadMarkdown(exportText, `${filename}.md`);
        setToastMessage(`Downloaded ${filename}.md directly to your device!`);
      } else if (selectedFormat === 'json') {
        downloadJson({ title: safeTitle, artifact: selectedArtifact, sections: exportSections, text: exportText }, `${filename}.json`);
        setToastMessage(`Downloaded ${filename}.json directly to your device!`);
      } else if (selectedFormat === 'csv') {
        const csvRows = exportSections.map((s) => ({ Section: s.label, Content: s.content }));
        downloadCsv(['Section', 'Content'], csvRows, `${filename}.csv`);
        setToastMessage(`Downloaded ${filename}.csv directly to your device!`);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to generate export artifact. Ensure backend server is active.');
    } finally {
      setIsExporting(false);
    }
  }

  function handleCopyPreview() {
    if (!previewContent) return;
    copyToClipboard(previewContent).then(() => setToastMessage('Preview copied to clipboard!'));
  }

  return (
    <>
      <SectionHeader
        title="Export Center"
        description="Generate and download publication-grade PDF documents, Word (.docx), Markdown, JSON, or CSV."
        action={
          <Button
            variant="contained"
            startIcon={<Download size={18} />}
            disabled={isExporting || (loadingPapers && papers.length === 0)}
            onClick={handleExport}
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 700,
              boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.35)',
            }}
          >
            {isExporting ? 'Generating & Downloading...' : 'Generate & Download'}
          </Button>
        }
      />

      {isExporting && <LinearProgress className="mb-4 rounded-full" />}
      {errorMsg && <Alert severity="error" className="mb-4">{errorMsg}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Options Panel */}
        <div className="space-y-6 lg:col-span-2">
          {/* 1. Paper Selector */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              1. Select Source Research Paper
            </h2>
            <FormControl fullWidth size="small">
              <InputLabel>Select Paper</InputLabel>
              <Select
                value={selectedPaperId || (papers.length > 0 ? String(papers[0].id) : '')}
                label="Select Paper"
                onChange={(e) => setSelectedPaperId(e.target.value)}
                sx={{ borderRadius: '8px' }}
              >
                {papers.map((p) => (
                  <MenuItem key={p.id} value={String(p.id)}>
                    {p.title} ({p.pageCount || '?'} pages)
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </section>

          {/* 2. Artifact Type Selector */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              2. Select Artifact Type
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {artifactOptions.map((item) => {
                const Icon = item.icon;
                const isSelected = selectedArtifact === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedArtifact(item.id)}
                    className={`relative cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr ${item.color} text-white shadow-sm`}>
                        <Icon size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                      </div>
                      {isSelected && (
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                          <Check size={12} />
                        </div>
                      )}
                    </div>
                    <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Export Format Selector */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              3. Select Export Format
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {formatOptions.map((fmt) => {
                const Icon = fmt.icon;
                const isSelected = selectedFormat === fmt.id;

                return (
                  <div
                    key={fmt.id}
                    onClick={() => setSelectedFormat(fmt.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition-all duration-200 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/40'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon size={18} className={isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'} />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{fmt.title}</span>
                      </div>
                      <Chip label={fmt.badge} size="small" sx={{ fontSize: '0.65rem', height: '18px' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Live Preview Box */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Export Content Preview
              </h2>
              {previewContent && (
                <Button size="small" startIcon={<Copy size={14} />} onClick={handleCopyPreview} sx={{ textTransform: 'none', fontSize: '0.75rem' }}>
                  Copy
                </Button>
              )}
            </div>

            <div className="min-h-[360px] rounded-lg bg-slate-950 p-4 font-mono text-xs text-slate-200 overflow-y-auto max-h-[460px]">
              {previewContent ? (
                <pre className="whitespace-pre-wrap">{previewContent}</pre>
              ) : (
                <div className="flex min-h-[300px] flex-col items-center justify-center text-center text-slate-500">
                  <Download className="mb-2 h-8 w-8 text-slate-600" />
                  <p className="text-xs font-semibold">No export generated yet.</p>
                  <p className="mt-1 text-[11px] opacity-70">
                    Select a paper, artifact type, and format above, then click <strong>Generate & Download</strong>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3500}
        onClose={() => setToastMessage('')}
        message={toastMessage}
      />
    </>
  );
}
