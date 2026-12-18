import { Eye, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { INQUIRY_STATUSES } from '../../lib/constants';
import { deleteInquiry, updateInquiryStatus } from '../../services/portfolioApi';

export default function InquiriesManager({ inquiries, onRefresh }) {
  const [filter, setFilter] = useState('all');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    if (filter === 'all') return inquiries;
    return inquiries.filter((i) => i.status === filter);
  }, [inquiries, filter]);

  const handleStatusChange = async (id, nextStatus) => {
    setError('');
    try {
      await updateInquiryStatus(id, nextStatus);
      await onRefresh();
      if (selectedInquiry?.id === id) {
        setSelectedInquiry((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    } catch (err) {
      setError(err?.message || 'Failed to update inquiry status.');
    }
  };

  const handleDelete = async (inq) => {
    if (!window.confirm(`Delete inquiry from ${inq.client_name}?`)) return;
    setError('');
    try {
      await deleteInquiry(inq.id);
      if (selectedInquiry?.id === inq.id) setSelectedInquiry(null);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to delete inquiry.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Client Inquiries</h2>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Review project briefs, track follow-ups, and clean up spam inquiries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', ...INQUIRY_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === status
                  ? 'bg-[#FF6B35] text-white'
                  : 'border border-white/10 bg-[#141414] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-[#A1A1AA]">
          No inquiries in this view.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#141414] p-5 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-white">
                    {inq.client_name}
                  </h3>
                  <span className="text-xs text-[#A1A1AA]">{inq.email}</span>
                </div>
                <p className="mt-1 text-xs text-[#FF6B35]">
                  {inq.project_type} &bull; {inq.budget} &bull;{' '}
                  {new Date(inq.created_at).toLocaleDateString()}
                </p>
                <p className="mt-2 line-clamp-2 text-sm text-[#A1A1AA]">{inq.message}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label={`Status for ${inq.client_name}`}
                  value={inq.status}
                  onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#080808] px-3 py-2 text-xs font-semibold capitalize text-white focus:border-[#FF6B35] focus:outline-none"
                >
                  {INQUIRY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setSelectedInquiry(inq)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:border-[#FF6B35]"
                >
                  <Eye className="h-3.5 w-3.5" /> Read
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(inq)}
                  aria-label={`Delete inquiry from ${inq.client_name}`}
                  className="rounded-xl border border-white/10 p-2 text-[#A1A1AA] hover:border-red-500/50 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Message Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {selectedInquiry.client_name}
                </h3>
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="text-xs text-[#FF6B35] hover:underline"
                >
                  {selectedInquiry.email}
                </a>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="rounded-lg p-1.5 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#080808] p-4 text-xs">
              <div>
                <span className="text-[#A1A1AA]">Category</span>
                <p className="mt-0.5 font-semibold text-white">{selectedInquiry.project_type}</p>
              </div>
              <div>
                <span className="text-[#A1A1AA]">Budget</span>
                <p className="mt-0.5 font-semibold text-white">{selectedInquiry.budget}</p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Full Message
              </p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/10 bg-[#080808] p-4 text-sm leading-relaxed text-white">
                {selectedInquiry.message}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <div className="flex items-center gap-2">
                {INQUIRY_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleStatusChange(selectedInquiry.id, st)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                      selectedInquiry.status === st
                        ? 'bg-[#FF6B35] text-white'
                        : 'border border-white/10 text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="text-xs font-semibold text-[#A1A1AA] hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
