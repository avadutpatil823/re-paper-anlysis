import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Snackbar,
  TextField,
  Tooltip,
} from '@mui/material';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  Bot,
  ChevronDown,
  Copy,
  FileText,
  HelpCircle,
  Paperclip,
  Send,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import { askPaper } from '../../services/aiApi.js';
import { getPapers } from '../../services/dashboardApi.js';
import { copyToClipboard } from '../../utils/exportUtils.js';

export function ChatPage() {
  const [paperId, setPaperId] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! Select an uploaded paper from the left panel and ask any question. Answers are source-grounded with exact page numbers, source excerpts, and confidence ratings.',
    },
  ]);

  const { data: papers = [] } = useQuery({ queryKey: ['papers'], queryFn: getPapers });
  const selectedPaper = papers.find((p) => String(p.id) === String(paperId));

  const mutation = useMutation({
    mutationFn: askPaper,
    onSuccess: (answer) => {
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          text: answer.answer,
          page: answer.pageNumber ? `Page ${answer.pageNumber}` : 'Page unavailable',
          confidence: answer.confidenceScore,
          source: answer.sourceParagraph,
          citation: answer.citation,
        },
      ]);
    },
  });

  function send(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const question = form.get('question');
    if (!question || !paperId) return;
    setMessages((current) => [...current, { role: 'user', text: question }]);
    mutation.mutate({ paperId: Number(paperId), question });
    event.currentTarget.reset();
  }

  function handleCopy(text) {
    copyToClipboard(text).then(() => setToastMessage('Answer copied to clipboard!'));
  }

  return (
    <>
      <SectionHeader
        title="AI Paper Chat"
        description="Ask questions about a specific paper and retrieve source-grounded answers with citations."
      />

      <section className="grid min-h-[72vh] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:grid-cols-[300px_1fr]">
        {/* Left Paper Inspector Sidebar */}
        <aside className="border-b border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/60 xl:border-b-0 xl:border-r">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={18} className="text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Target Paper
            </h2>
          </div>

          <TextField
            label="Select Paper to Chat"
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

          {selectedPaper ? (
            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="line-clamp-2 text-xs font-bold text-slate-900 dark:text-white">
                {selectedPaper.title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                <Chip
                  label={`${selectedPaper.pageCount || 1} Pages`}
                  size="small"
                  color="primary"
                  sx={{ fontSize: '0.65rem', height: 20 }}
                />
                <Chip
                  label={selectedPaper.processingStatus || 'READY'}
                  size="small"
                  color="success"
                  sx={{ fontSize: '0.65rem', height: 20 }}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                File: {selectedPaper.originalFilename}
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
              Select a paper to start querying text chunks.
            </div>
          )}
        </aside>

        {/* Right Chat Messaging Container */}
        <div className="flex min-h-[72vh] flex-col bg-white dark:bg-slate-900">
          {mutation.isError && (
            <Alert severity="error" className="m-4">
              Chat failed. Please verify backend connection and paper processing status.
            </Alert>
          )}

          {/* Messages Stream */}
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';

              return (
                <div
                  key={idx}
                  className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-sm">
                      <Bot size={18} />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl rounded-2xl p-4 shadow-sm ${
                      isUser
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      {!isUser && (
                        <Tooltip title="Copy Answer">
                          <IconButton
                            size="small"
                            onClick={() => handleCopy(msg.text)}
                            sx={{ color: 'inherit', opacity: 0.7 }}
                          >
                            <Copy size={14} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </div>

                    {!isUser && (msg.page || msg.confidence) && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-700/80">
                        {msg.page && (
                          <Chip
                            icon={<FileText size={12} />}
                            label={msg.page}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.65rem', height: 20 }}
                          />
                        )}
                        {msg.confidence && (
                          <Chip
                            label={`Confidence ${(msg.confidence * 100).toFixed(0)}%`}
                            size="small"
                            color={msg.confidence >= 0.75 ? 'success' : 'warning'}
                            sx={{ fontSize: '0.65rem', height: 20, fontWeight: 700 }}
                          />
                        )}
                      </div>
                    )}

                    {!isUser && msg.source && (
                      <Accordion
                        elevation={0}
                        sx={{
                          mt: 1.5,
                          bgcolor: 'transparent',
                          '&:before': { display: 'none' },
                        }}
                      >
                        <AccordionSummary
                          expandIcon={<ChevronDown size={14} />}
                          sx={{ p: 0, minHeight: 'auto' }}
                        >
                          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                            View Source Excerpt
                          </span>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 0, pt: 1 }}>
                          <p className="rounded-lg bg-white p-3 text-[11px] leading-relaxed text-slate-600 border border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
                            {msg.source}
                          </p>
                        </AccordionDetails>
                      </Accordion>
                    )}
                  </div>

                  {isUser && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white">
                      <User size={18} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Prompt Form Input Bar */}
          <form
            onSubmit={send}
            className="flex gap-3 border-t border-slate-200 p-4 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <TextField
              name="question"
              placeholder="Ask a question about the methodology, dataset, or results..."
              fullWidth
              size="small"
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
            />
            <Button
              type="submit"
              variant="contained"
              disabled={!paperId || mutation.isPending}
              sx={{ borderRadius: '10px', px: 3, fontWeight: 700 }}
            >
              <Send size={18} />
            </Button>
          </form>
        </div>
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
