import { useState } from 'react';
import {
  Search,
  Copy,
  Check,
  Trash2,
  ExternalLink,
  Loader2,
  AlertCircle,
  Link2,
  X,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import DeleteLinkDialog from '../components/DeleteLinkDialog';
import { useMyLinks } from '../context/AuthContext';

export default function LinksPage() {
  const { urls, loading, error } = useMyLinks();
  const [search, setSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState('');
  const [linkToDelete, setLinkToDelete] = useState(null);

  const handleCopy = async (shortUrl, shortCode) => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopiedCode(shortCode);
      setTimeout(() => setCopiedCode(''), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const query = search.trim().toLowerCase();
  const filtered = urls.filter(({ short_code, short_url, original_url }) =>
    [short_code, short_url, original_url].some((value) => value.toLowerCase().includes(query))
  );

  return (
    <DashboardLayout title="My Links" subtitle="Search, copy, and manage all your shortened URLs">
      <div className="bg-white rounded-2xl border border-[#D6D6D6]/60 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-[#D6D6D6]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div role="search" className="flex-1 max-w-md">
            <label htmlFor="link-search" className="mb-2 block text-sm font-semibold">Search links</label>
            <div className="relative">
              <Search aria-hidden="true" className="w-4 h-4 text-[#383838] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="link-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by short link or destination"
                className="w-full pl-10 pr-10 py-2 rounded-xl border border-[#D6D6D6] bg-[#F4F7FE]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#1463FF] [&::-webkit-search-cancel-button]:appearance-none"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#383838] hover:bg-[#B1CBFF]/30"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <span aria-live="polite" className="text-xs font-semibold text-[#383838]">
            {query ? `${filtered.length} of ${urls.length}` : urls.length} {urls.length === 1 ? 'link' : 'links'}
          </span>
        </div>

        {error && (
          <div className="m-6 flex items-start gap-2 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-[#383838]">
            <Loader2 className="w-5 h-5 animate-spin text-[#1463FF]" />
            Loading links...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Link2 className="w-10 h-10 text-[#B1CBFF] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#101010]">
              {query ? 'No matching links found' : 'No links yet'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#D6D6D6]/50">
            {filtered.map((item) => (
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
                    onClick={() => setLinkToDelete(item)}
                    className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 disabled:opacity-50 cursor-pointer"
                    title="Delete link"
                    aria-label={`Delete link ${item.short_code}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {linkToDelete && (
        <DeleteLinkDialog link={linkToDelete} onDismiss={() => setLinkToDelete(null)} />
      )}
    </DashboardLayout>
  );
}
