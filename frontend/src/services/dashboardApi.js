import { apiClient } from './apiClient.js';

export async function getDashboard() {
  const { data } = await apiClient.get('/dashboard');
  return data;
}

export async function getPapers() {
  const { data } = await apiClient.get('/papers');
  return data;
}

export async function getAdminStatistics() {
  const { data } = await apiClient.get('/admin/statistics');
  return data;
}
export async function getAdminOverview() {
  const { data } = await apiClient.get('/admin/overview');
  return data;
}

export async function blockAdminUser(userId) {
  const { data } = await apiClient.post(`/admin/users/${userId}/block`);
  return data;
}

export async function unblockAdminUser(userId) {
  const { data } = await apiClient.post(`/admin/users/${userId}/unblock`);
  return data;
}

export async function deleteAdminUser(userId) {
  const { data } = await apiClient.delete(`/admin/users/${userId}`);
  return data;
}
