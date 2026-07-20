import { Alert, Button, Chip, LinearProgress } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { FileText, Trash2, Upload, UploadCloud } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { uploadPaper } from '../../services/aiApi.js';

export function UploadPage() {
  const [files, setFiles] = useState([]);
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'url'
  const [urlInput, setUrlInput] = useState('');

  const mutation = useMutation({
    mutationFn: async () => {
      const results = [];
      for (const file of files) {
        const res = await uploadPaper(file);
        results.push(res);
      }
      return results;
    },
    onSuccess: () => {
      setFiles([]);
    },
  });

  const totalSize = useMemo(() => files.reduce((sum, file) => sum + file.size, 0), [files]);
  const errorMessage =
    mutation.error?.response?.data?.message ||
    mutation.error?.message ||
    'Upload failed. Check backend connection and PDF validity.';

  function handleFiles(fileList) {
    setFiles(Array.from(fileList).filter((file) => file.type === 'application/pdf' || file.name.endsWith('.pdf')));
  }

  function removeFile(index) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Upload Research Papers"
        description="Upload PDF documents to parse text, build semantic vector indexes, and run AI evaluations."
      />

      {/* Main Upload Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:p-8">
        {/* Upload Mode Tabs */}
        <div className="mb-6 flex border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition-all ${
              activeTab === 'upload'
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400'
            }`}
          >
            <UploadCloud size={16} />
            <span>Local PDF File Upload</span>
          </button>
        </div>

        {/* Drag & Drop Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
          }}
          className="group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-10 text-center transition-all hover:border-indigo-500 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/40 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/30"
        >
          <input
            type="file"
            accept=".pdf,application/pdf"
            multiple
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />

          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 shadow-sm transition-transform group-hover:scale-110 dark:bg-indigo-950/70 dark:text-indigo-400">
            <UploadCloud size={28} className="animate-float" />
          </div>

          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Drag and drop your PDF research papers here
          </p>

          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Supports multi-file PDF upload up to 50MB per paper
          </p>

          <Button
            variant="outlined"
            size="small"
            sx={{ mt: 2, borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
          >
            Browse Computer Files
          </Button>
        </div>

        {/* Selected Files Queue */}
        {files.length > 0 && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Files Queue ({files.length})
              </h3>
              <Chip
                label={`Total: ${(totalSize / 1024 / 1024).toFixed(2)} MB`}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem' }}
              />
            </div>

            <div className="space-y-2">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <FileText size={18} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFile(idx)}
                    className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {mutation.isPending && <LinearProgress className="rounded-full" />}
            {mutation.isError && <Alert severity="error">{errorMessage}</Alert>}
            {mutation.isSuccess && (
              <Alert severity="success">
                Successfully uploaded and processed {mutation.data.length} paper(s)!
              </Alert>
            )}

            <div className="flex justify-end pt-2">
              <Button
                variant="contained"
                startIcon={<Upload size={18} />}
                disabled={mutation.isPending}
                onClick={() => mutation.mutate()}
                sx={{ borderRadius: '8px', px: 4, fontWeight: 700, textTransform: 'none' }}
              >
                {mutation.isPending ? 'Processing & Indexing...' : 'Start Paper Ingestion'}
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
