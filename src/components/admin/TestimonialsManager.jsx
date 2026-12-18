import { Edit3, Loader2, Plus, Quote, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  createTestimonial,
  deleteTestimonial,
  updateTestimonial,
} from '../../services/portfolioApi';

const EMPTY_TESTIMONIAL = {
  client_name: '',
  project_name: '',
  project_id: '',
  feedback: '',
};

export default function TestimonialsManager({ testimonials, projects, onRefresh }) {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TESTIMONIAL);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_TESTIMONIAL);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      client_name: item.client_name,
      project_name: item.project_name,
      project_id: item.project_id || '',
      feedback: item.feedback,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (
      form.client_name.trim().length < 2 ||
      form.project_name.trim().length < 2 ||
      form.feedback.trim().length < 5
    ) {
      setError('Enter client name, project name, and feedback (min 5 characters).');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        client_name: form.client_name.trim(),
        project_name: form.project_name.trim(),
        project_id: form.project_id || null,
        feedback: form.feedback.trim(),
        author_id: user?.id || null,
      };
      if (editingId) {
        await updateTestimonial(editingId, payload);
      } else {
        await createTestimonial(payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to save testimonial.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete review from ${item.client_name}?`)) return;
    try {
      await deleteTestimonial(item.id);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to delete testimonial.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Client Testimonials</h2>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Add genuine client reviews to build trust on your public portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF8559]"
        >
          <Plus className="h-4 w-4" /> Add Review
        </button>
      </div>

      {error && !modalOpen && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {testimonials.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-[#A1A1AA]">
          No client testimonials added yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141414] p-5"
            >
              <div>
                <Quote className="h-5 w-5 text-[#FF6B35]/70" />
                <p className="mt-3 text-sm leading-relaxed text-white/90">
                  &ldquo;{item.feedback}&rdquo;
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <div>
                  <p className="font-display text-sm font-bold text-white">{item.client_name}</p>
                  <p className="font-mono text-xs text-[#FF6B35]">{item.project_name}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit review from ${item.client_name}`}
                    className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Delete review from ${item.client_name}`}
                    className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:border-red-500/50 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Review' : 'Add Client Review'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Client Name *
                </label>
                <input
                  type="text"
                  value={form.client_name}
                  onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={form.project_name}
                  onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  required
                />
              </div>

              {projects.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Link to Portfolio Project (Optional)
                  </label>
                  <select
                    value={form.project_id}
                    onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  >
                    <option value="">None</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Feedback *
                </label>
                <textarea
                  rows={4}
                  value={form.feedback}
                  onChange={(e) => setForm({ ...form, feedback: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  required
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-white/15 px-5 py-2 text-xs font-semibold text-[#A1A1AA] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-6 py-2 text-xs font-semibold text-white hover:bg-[#FF8559] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingId ? 'Save Review' : 'Add Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
