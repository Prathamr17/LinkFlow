import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Link2,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Plus,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { urlsApi } from '../api/urls';
import { tasksApi } from '../api/tasks';
import { getErrorMessage } from '../api/client';
import { useAuth, useMyLinks } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();
  const inputRef = useRef(null);

  const { urls, loading, error: linksError, loadLinks, updateLinks } = useMyLinks();
  const [deleteError, setDeleteError] = useState('');
  const error = deleteError || linksError;
  const [healthStatus, setHealthStatus] = useState('checking');
  const healthRequest = useRef(null);

  const [originalUrl, setOriginalUrl] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [copiedCode, setCopiedCode] = useState('');
  const [deletingCode, setDeletingCode] = useState('');

  const loadHealth = useCallback(() => {
    if (healthRequest.current) return;
    healthRequest.current = tasksApi.getHealth()
      .then((health) => setHealthStatus(health?.status || 'healthy'))
      .catch(() => setHealthStatus('unavailable'))
      .finally(() => { healthRequest.current = null; });
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    const trimmed = originalUrl.trim();
    if (!trimmed) {
      setCreateError('Please enter a valid URL (e.g., https://example.com).');
      return;
    }

    setCreating(true);
    try {
      const created = await urlsApi.createShortUrl(trimmed);
      updateLinks((prev) => [created, ...prev.filter((item) => item.short_code !== created.short_code)]);
      setOriginalUrl('');
    } catch (err) {
      setCreateError(getErrorMessage(err, 'Could not shorten URL.'));
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (shortUrl, shortCode) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedCode(shortCode);
      setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
  };

  const handleDelete = async (shortCode) => {
    setDeleteError('');
    setDeletingCode(shortCode);
    try {
      await urlsApi.deleteUrl(shortCode);
      updateLinks((prev) => prev.filter((item) => item.short_code !== shortCode));
    } catch (err) {
      setDeleteError(getErrorMessage(err, 'Failed to delete link.'));
    } finally {
      setDeletingCode('');
    }
  };

  const focusQuickCreate = () => {
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle={`Welcome back, ${user?.email || 'User'}`}
      onQuickCreate={focusQuickCreate}
    >
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#1463FF] text-white rounded-2xl p-5 shadow-md shadow-[#1463FF]/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B1CBFF]">
              Total Short Links
            </span>
            <Link2 className="w-5 h-5 text-[#B1CBFF]" />
          </div>
          <p className="text-3xl font-extrabold mt-2">{loading ? '—' : urls.length}</p>
          <p className="text-xs text-[#F4F7FE]/80 mt-1">Owned by your account</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#D6D6D6]/60 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#383838]">
              Account Status
            </span>
            <ShieldCheck className="w-5 h-5 text-[#1463FF]" />
          </div>
          <p className="text-2xl font-bold text-[#101010] mt-2">
            {user?.is_active ? 'Active' : 'Inactive'}
          </p>
          <p className="text-xs text-[#383838] mt-1">JWT Authenticated</p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-[#D6D6D6]/60 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#383838]">
              Backend Service
            </span>
            <Activity className="w-5 h-5 text-[#1463FF]" />
          </div>
          <p className="text-2xl font-bold text-[#101010] mt-2 capitalize">{healthStatus}</p>
          <p className="text-xs text-[#383838] mt-1">FastAPI + Redis</p>
        </div>
      </div>

      {/* Quick Shortener Card */}
      <div className="bg-white rounded-2xl p-6 border border-[#D6D6D6]/60 shadow-xs mb-8">
        <h2 className="text-base font-bold text-[#101010] mb-1">Create a Short Link</h2>
        <p className="text-xs text-[#383838] mb-4">
          Paste a destination URL below to generate a tracked short link.
        </p>

        {createError && (
          <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{createError}</span>
          </div>
        )}

        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
          <input
            ref={inputRef}
            type="url"
            required
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            placeholder="https://example.com/your-long-url"
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#D6D6D6] bg-[#F4F7FE]/60 text-sm text-[#101010] focus:outline-none focus:ring-2 focus:ring-[#1463FF] focus:border-transparent"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 bg-[#1463FF] hover:bg-[#1152D4] disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            {creating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Shortening...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                Shorten URL
              </>
            )}
          </button>
        </form>
      </div>

      {/* Recent Links */}
      <div className="bg-white rounded-2xl border border-[#D6D6D6]/60 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#D6D6D6]/60 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#101010]">Your Short Links</h2>
          <button
            type="button"
            onClick={() => {
              setDeleteError('');
              loadLinks(true);
              loadHealth();
            }}
            className="text-xs font-semibold text-[#1463FF] hover:text-[#1152D4] cursor-pointer"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="m-6 flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-[#383838]">
            <Loader2 className="w-5 h-5 animate-spin text-[#1463FF]" />
            Loading your links...
          </div>
        ) : urls.length === 0 ? (
          <div className="p-10 text-center">
            <Link2 className="w-10 h-10 text-[#B1CBFF] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#101010]">No links yet</p>
            <p className="text-xs text-[#383838] mt-1">
              Use the form above to create your first short link.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#D6D6D6]/50">
            {urls.map((item) => (
              <div
                key={item.short_code}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F4F7FE]/50 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#F4F7FE] text-[#1463FF] text-xs font-mono font-semibold border border-[#B1CBFF]/60">
                      {item.short_code}
                    </span>
                    <a
                      href={item.short_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold text-[#1463FF] hover:underline truncate"
                    >
                      {item.short_url}
                    </a>
                  </div>
                  <p className="text-xs text-[#383838] truncate mt-1">{item.original_url}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.short_url, item.short_code)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D6D6] bg-white hover:bg-[#F4F7FE] text-xs font-medium text-[#101010] cursor-pointer"
                  >
                    {copiedCode === item.short_code ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>

                  <a
                    href={item.short_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg border border-[#D6D6D6] bg-white hover:bg-[#F4F7FE] text-[#383838]"
                    title="Open short URL"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    disabled={deletingCode === item.short_code}
                    onClick={() => handleDelete(item.short_code)}
                    className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 disabled:opacity-50 cursor-pointer"
                    title="Delete link"
                  >
                    {deletingCode === item.short_code ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
