import { apiClient } from './apiClient.js';

export async function uploadPaper(file) {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await apiClient.post('/papers', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function generateAnalysis(paperId) {
  const { data } = await apiClient.post('/ai/analysis', { paperId });
  return data;
}

export async function askPaper(payload) {
  const { data } = await apiClient.post('/ai/chat', payload);
  return data;
}

export async function semanticSearch(query) {
  const { data } = await apiClient.post('/ai/search', { query });
  return data;
}

export async function comparePapers(paperIds) {
  const { data } = await apiClient.post('/ai/compare', { paperIds });
  return data;
}

export async function generateLiteratureReview(paperIds) {
  const { data } = await apiClient.post('/ai/literature-review', { paperIds });
  return data;
}

export async function generateCitation(payload) {
  const { data } = await apiClient.post('/ai/citations', payload);
  return data;
}
