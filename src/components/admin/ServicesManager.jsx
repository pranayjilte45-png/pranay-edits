import { Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { SERVICE_ICON_OPTIONS } from '../../lib/constants';
import { createService, deleteService, updateService } from '../../services/portfolioApi';
import DynamicIcon from '../common/DynamicIcon';

const EMPTY_SERVICE = {
  title: '',
  description: '',
  icon: 'Film',
  sort_order: 0,
};

export default function ServicesManager({ services, onRefresh }) {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_SERVICE, sort_order: services.length + 1 });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (service) => {
    setEditingId(service.id);
    setForm({
      title: service.title,
      description: service.description,
      icon: service.icon || 'Film',
      sort_order: service.sort_order ?? 0,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (form.title.trim().length < 2 || form.description.trim().length < 5) {
      setError('Enter a valid service title and description.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        icon: form.icon,
        sort_order: Number(form.sort_order) || 0,
        author_id: user?.id || null,
      };
      if (editingId) {
        await updateService(editingId, payload);
      } else {
        await createService(payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (service) => {
    if (!window.confirm(`Delete service "${service.title}"?`)) return;
    try {
      await deleteService(service.id);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to delete service.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Services</h2>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Manage the editing services showcased on your public website.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#FF8559]"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {error && !modalOpen && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {services.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-[#A1A1AA]">
          No services configured yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141414] p-5"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#FF6B35]/30 bg-[#FF6B35]/10 text-[#FF6B35]">
                  <DynamicIcon name={service.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-white">{service.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-mono text-[11px] text-[#A1A1AA]">
                  Order: {service.sort_order}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(service)}
                    aria-label={`Edit ${service.title}`}
                    className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(service)}
                    aria-label={`Delete ${service.title}`}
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
                {editingId ? 'Edit Service' : 'Add Service'}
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
                  Service Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Icon
                  </label>
                  <select
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  >
                    {SERVICE_ICON_OPTIONS.map((iconName) => (
                      <option key={iconName} value={iconName}>
                        {iconName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  {editingId ? 'Save Service' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
