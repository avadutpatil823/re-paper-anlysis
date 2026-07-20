import {
  Alert,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  LinearProgress,
  Snackbar,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { BookOpen, Copy, FileText, Search as SearchIcon } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { semanticSearch } from '../../services/aiApi.js';
import { copyToClipboard } from '../../utils/exportUtils.js';

export function SearchPage() {
  const [toastMessage, setToastMessage] = useState('');
  const mutation = useMutation({ mutationFn: semanticSearch });

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = form.get('query');
    if (query) mutation.mutate(query);
  }

  function handleCopy(text) {
    copyToClipboard(text).then(() => setToastMessage('Snippet copied to clipboard!'));
  }

  return (
    <>
      <SectionHeader
        title="Semantic Search"
        description="Perform neural and lexical semantic search across all your uploaded research papers."
      />

      <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <TextField
            name="query"
            fullWidth
            placeholder="Search e.g. transformer architectures, attention mechanisms, loss functions..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon size={18} className="text-slate-400" />
                </InputAdornment>
              ),
            }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={mutation.isPending}
            sx={{ borderRadius: '10px', px: 4, fontWeight: 700, textTransform: 'none' }}
          >
            {mutation.isPending ? 'Searching...' : 'Search'}
          </Button>
        </form>

        {mutation.isPending && (
          <div className="mt-4">
            <LinearProgress className="rounded-full" />
            <p className="mt-2 text-center text-xs text-slate-500">
              Searching across indexed PDF text chunks...
            </p>
          </div>
        )}

        {mutation.isError && (
          <Alert severity="error" className="mt-4">
            Semantic search failed. Please check backend connection.
          </Alert>
        )}
      </section>

      {/* Results List */}
      <section className="space-y-3">
        {(mutation.data || []).map((item) => (
          <article
            key={item.chunkId}
            className="group relative rounded-xl border border-slate-200 bg-white p-4.5 transition-all hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <h3 className="line-clamp-1 text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.preview}
                </p>
              </div>

              <div className="flex flex-col items-end gap-2">
                <Chip
                  icon={<FileText size={12} />}
                  label={`Page ${item.pageNumber}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ fontSize: '0.7rem', height: 22, fontWeight: 600 }}
                />
                <Tooltip title="Copy Snippet">
                  <IconButton size="small" onClick={() => handleCopy(item.preview)}>
                    <Copy size={14} />
                  </IconButton>
                </Tooltip>
              </div>
            </div>
          </article>
        ))}

        {mutation.isSuccess && mutation.data.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500 dark:border-slate-800">
            No matching paper chunks found for your query.
          </div>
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
