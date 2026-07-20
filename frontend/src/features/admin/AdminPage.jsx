import { Alert, Button, Chip, LinearProgress } from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, CheckCircle2, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MetricCard } from '../../components/MetricCard.jsx';
import { SectionHeader } from '../../components/SectionHeader.jsx';
import {
  blockAdminUser,
  deleteAdminUser,
  getAdminOverview,
  unblockAdminUser,
} from '../../services/dashboardApi.js';
import { tokenStore } from '../../services/tokenStore.js';

function formatDate(value) {
  if (!value) {
    return 'Never';
  }
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function roleLabel(roles = []) {
  return roles.includes('ROLE_ADMIN') ? 'Admin' : 'User';
}

export function AdminPage() {
  const queryClient = useQueryClient();
  const currentUser = tokenStore.getUser();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-overview'], queryFn: getAdminOverview });

  const refreshAdmin = () => queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
  const blockMutation = useMutation({ mutationFn: blockAdminUser, onSuccess: refreshAdmin });
  const unblockMutation = useMutation({ mutationFn: unblockAdminUser, onSuccess: refreshAdmin });
  const deleteMutation = useMutation({ mutationFn: deleteAdminUser, onSuccess: refreshAdmin });

  function confirmDelete(user) {
    if (window.confirm(`Delete ${user.fullName}? This removes the user and their workspace data.`)) {
      deleteMutation.mutate(user.id);
    }
  }

  const busyUserId = blockMutation.variables || unblockMutation.variables || deleteMutation.variables;
  const activity = data?.dailyUserActivity || [];
  const latestUsers = data?.latestUsers || [];

  return (
    <>
      <SectionHeader title="Admin Dashboard" description="Monitor users, account access, uploads, and daily site activity." />
      {isLoading && <LinearProgress className="mb-4" />}
      {isError && <Alert severity="warning" className="mb-4">Admin data requires an admin account.</Alert>}
      {(blockMutation.isError || unblockMutation.isError || deleteMutation.isError) && (
        <Alert severity="error" className="mb-4">Admin action failed. Refresh and try again.</Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Users" value={data?.totalUsers ?? 0} />
        <MetricCard label="Active users" value={data?.activeUsers ?? 0} tone="blue" detail="Enabled and unlocked" />
        <MetricCard label="Blocked users" value={data?.blockedUsers ?? 0} tone="rose" detail="Cannot sign in" />
        <MetricCard label="Uploaded papers" value={data?.totalPapers ?? 0} tone="amber" detail="Across all users" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.4fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-950 dark:text-white">Users Day To Day</h2>
          <div className="mt-4 h-72">
            {activity.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No user visits recorded yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d4d8de" />
                  <XAxis dataKey="day" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="users" fill="#0f766e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-950 dark:text-white">Latest Users</h2>
            <Chip size="small" label={`${latestUsers.length} shown`} />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-bold">User</th>
                  <th className="px-3 py-2 font-bold">Role</th>
                  <th className="px-3 py-2 font-bold">Papers</th>
                  <th className="px-3 py-2 font-bold">Last seen</th>
                  <th className="px-3 py-2 font-bold">Status</th>
                  <th className="px-3 py-2 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {latestUsers.length === 0 && (
                  <tr>
                    <td className="px-3 py-5 text-slate-500 dark:text-slate-400" colSpan={6}>No users found.</td>
                  </tr>
                )}
                {latestUsers.map((user) => {
                  const blocked = !user.enabled || !user.accountNonLocked;
                  const isCurrentUser = user.id === currentUser?.id;
                  const actionDisabled = busyUserId === user.id || isCurrentUser;
                  return (
                    <tr key={user.id} className="align-top">
                      <td className="px-3 py-3">
                        <p className="font-bold text-slate-950 dark:text-white">{user.fullName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                      </td>
                      <td className="px-3 py-3">{roleLabel(user.roles)}</td>
                      <td className="px-3 py-3">{user.uploadedPapers}</td>
                      <td className="px-3 py-3 whitespace-nowrap">{formatDate(user.lastLoginAt)}</td>
                      <td className="px-3 py-3">
                        <Chip size="small" color={blocked ? 'error' : 'success'} label={blocked ? 'Blocked' : 'Active'} />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-2">
                          {blocked ? (
                            <Button size="small" variant="outlined" startIcon={<CheckCircle2 size={16} />} disabled={actionDisabled} onClick={() => unblockMutation.mutate(user.id)}>
                              Unblock
                            </Button>
                          ) : (
                            <Button size="small" variant="outlined" color="warning" startIcon={<Ban size={16} />} disabled={actionDisabled} onClick={() => blockMutation.mutate(user.id)}>
                              Block
                            </Button>
                          )}
                          <Button size="small" variant="outlined" color="error" startIcon={<Trash2 size={16} />} disabled={actionDisabled} onClick={() => confirmDelete(user)}>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
