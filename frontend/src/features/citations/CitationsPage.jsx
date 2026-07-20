import {
  Alert,
  Button,
  Chip,
  IconButton,
  LinearProgress,
  MenuItem,
  Snackbar,
  Tab,
  Tabs,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import { BookOpen, Copy, Download, FileSearch, FileText, RefreshCw, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { generateCitation } from '../../services/aiApi.js';
import { getPapers } from '../../services/dashboardApi.js';
import { copyToClipboard } from '../../utils/exportUtils.js';

const styles = ['APA', 'IEEE', 'MLA', 'Chicago', 'Harvard', 'BibTex'];

export function CitationsPage() {
  const [activeTab, setActiveTab] = useState(0); // 0 = Paper Library, 1 = Citation Converter
  const [paperId, setPaperId] = useState('');
  const [rawCitationText, setRawCitationText] = useState('');
  const [style, setStyle] = useState('APA');
  const [toastMessage, setToastMessage] = useState('');

  const { data: papers = [] } = useQuery({ queryKey: ['papers'], queryFn: getPapers });
  const selectedPaper = papers.find((p) => String(p.id) === String(paperId));

  const mutation = useMutation({
    mutationFn: (overrideStyle) => {
      const targetStyle = overrideStyle || style;
      if (activeTab === 0) {
        return generateCitation({ paperId: Number(paperId), style: targetStyle });
      } else {
        return generateCitation({ rawCitationText, style: targetStyle });
      }
    },
  });

  function handleConvert(newStyle) {
    const target = newStyle || style;
    if (newStyle) setStyle(newStyle);
    mutation.mutate(target);
  }

  function handleCopy() {
    if (!mutation.data?.citationText) return;
    copyToClipboard(mutation.data.citationText).then(() => {
      setToastMessage(`Copied ${style} citation to clipboard!`);
    });
  }

  function handleDownload() {
    if (!mutation.data?.citationText) return;
    const isBib = style === 'BibTex';
    const paperTitle = selectedPaper ? selectedPaper.title : 'Converted';
    const filename = `${paperTitle}_citation.${isBib ? 'bib' : 'txt'}`;
    const blob = new Blob([mutation.data.citationText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setToastMessage(`Downloaded ${filename}`);
  }

  return (
    <>
      <SectionHeader
        title="Citation Hub & Converter"
        description="Generate citations from papers or convert any reference string between APA, IEEE, MLA, Chicago, Harvard, and BibTeX."
      />

      {/* Mode Switcher Tabs */}
      <div className="mb-6 rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <Tabs
          value={activeTab}
          onChange={(_, val) => setActiveTab(val)}
          variant="fullWidth"
          sx={{
            minHeight: '44px',
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.85rem',
              borderRadius: '8px',
              minHeight: '44px',
            },
          }}
        >
          <Tab icon={<BookOpen size={16} />} iconPosition="start" label="Generate from Paper Library" />
          <Tab icon={<Wand2 size={16} />} iconPosition="start" label="Convert Citation Format" />
        </Tabs>
      </div>

      {/* Tab 1: Generate from Paper Library */}
      {activeTab === 0 && (
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Select Research Paper"
                select
                fullWidth
                size="small"
                value={paperId}
                onChange={(e) => setPaperId(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
              >
                {papers.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.title}
                  </MenuItem>
                ))}
              </TextField>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Style:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {styles.map((s) => (
                    <Chip
                      key={s}
                      label={s}
                      onClick={() => setStyle(s)}
                      color={style === s ? 'primary' : 'default'}
                      variant={style === s ? 'filled' : 'outlined'}
                      sx={{ fontWeight: 700, cursor: 'pointer' }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Button
              startIcon={<FileText size={18} />}
              variant="contained"
              disabled={!paperId || mutation.isPending}
              onClick={() => handleConvert()}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 700,
                px: 3,
                boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.35)',
              }}
            >
              {mutation.isPending ? 'Formatting...' : 'Generate Citation'}
            </Button>
          </div>
        </section>
      )}

      {/* Tab 2: Convert Citation Format */}
      {activeTab === 1 && (
        <section className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Paste Citation String or Reference
            </h3>
            <p className="text-xs text-slate-500">
              Paste an existing citation (e.g. APA, IEEE, BibTeX, or raw text) and select the target style to convert.
            </p>
          </div>

          <TextField
            multiline
            rows={3}
            fullWidth
            placeholder="e.g. Vaswani, A., Shazeer, N., Parmar, N., et al. (2017). Attention is all you need. Advances in Neural Information Processing Systems, 30."
            value={rawCitationText}
            onChange={(e) => setRawCitationText(e.target.value)}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Target Style:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {styles.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    onClick={() => setStyle(s)}
                    color={style === s ? 'primary' : 'default'}
                    variant={style === s ? 'filled' : 'outlined'}
                    sx={{ fontWeight: 700, cursor: 'pointer' }}
                  />
                ))}
              </div>
            </div>

            <Button
              startIcon={<Wand2 size={18} />}
              variant="contained"
              disabled={!rawCitationText.trim() || mutation.isPending}
              onClick={() => handleConvert()}
              sx={{
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 700,
                px: 3,
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.35)',
              }}
            >
              {mutation.isPending ? 'Converting Citation...' : 'Convert Citation Format'}
            </Button>
          </div>
        </section>
      )}

      {/* Result Output Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Formatted Citation Output ({style})
            </h2>
            {mutation.data?.citationText && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                Click any style badge below to switch format on the fly.
              </p>
            )}
          </div>

          {mutation.data?.citationText && (
            <div className="flex items-center gap-2">
              {/* Quick Style Switcher Chips */}
              <div className="hidden sm:flex items-center gap-1">
                {styles.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    size="small"
                    onClick={() => handleConvert(s)}
                    color={style === s ? 'primary' : 'default'}
                    variant={style === s ? 'filled' : 'outlined'}
                    sx={{ fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer' }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1 pl-2">
                <Tooltip title="Copy Citation">
                  <IconButton size="small" onClick={handleCopy} color="primary">
                    <Copy size={16} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download File">
                  <IconButton size="small" onClick={handleDownload} color="primary">
                    <Download size={16} />
                  </IconButton>
                </Tooltip>
              </div>
            </div>
          )}
        </div>

        {mutation.isPending && (
          <div className="my-8 text-center">
            <LinearProgress className="mb-3 rounded-full" />
            <p className="text-xs font-semibold text-slate-500 animate-pulse">
              Formatting citation into standard {style} style...
            </p>
          </div>
        )}

        {mutation.isError && (
          <Alert severity="error" className="mb-4">
            Citation operation failed. Please check your backend connection.
          </Alert>
        )}

        {mutation.data?.citationText ? (
          <div className="relative rounded-xl border border-indigo-900/40 bg-slate-950 p-4 font-mono text-xs text-indigo-300 dark:border-slate-800">
            <pre className="whitespace-pre-wrap leading-relaxed">{mutation.data.citationText}</pre>
          </div>
        ) : (
          !mutation.isPending && (
            <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-800">
              <FileSearch className="mx-auto mb-2 h-10 w-10 text-indigo-500 opacity-70" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                No Citation Generated Yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Select a paper or paste a citation string above, then click <strong>Generate Citation</strong> or <strong>Convert Citation Format</strong>.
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
