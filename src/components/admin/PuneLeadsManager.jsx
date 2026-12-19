import {
  Check,
  Copy,
  Database,
  Loader2,
  MapPin,
  Phone,
  PhoneCall,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  PUNE_CALL_STATUSES,
  PUNE_LEAD_CATEGORIES,
  PUNE_LEADS_SEED,
} from '../../data/puneLeadsSeed';
import {
  bulkImportPuneLeads,
  createPuneLead,
  deletePuneLead,
  updatePuneLead,
} from '../../services/portfolioApi';

const EMPTY_LEAD = {
  company_name: '',
  category: PUNE_LEAD_CATEGORIES[0],
  area: 'Pune',
  phone: '',
  alternate_phone: '',
  notes: '',
};

function toTelHref(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export default function PuneLeadsManager({ leads, onRefresh }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [copiedId, setCopiedId] = useState('');
  const [importing, setImporting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_LEAD);
  const [saving, setSaving] = useState(false);
  const [editingNotesId, setEditingNotesId] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [error, setError] = useState('');

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((lead) => {
      if (categoryFilter !== 'All' && lead.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && lead.call_status !== statusFilter) return false;
      if (!q) return true;
      return (
        lead.company_name.toLowerCase().includes(q) ||
        lead.area.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        (lead.notes || '').toLowerCase().includes(q)
      );
    });
  }, [leads, search, categoryFilter, statusFilter]);

  const counts = useMemo(() => {
    const total = leads.length;
    const notCalled = leads.filter((l) => l.call_status === 'not_called').length;
    const interested = leads.filter((l) => l.call_status === 'interested').length;
    const calledOrFollowUp = leads.filter(
      (l) => l.call_status === 'called' || l.call_status === 'follow_up'
    ).length;
    return { total, notCalled, interested, calledOrFollowUp };
  }, [leads]);

  const handleImportSeed = async () => {
    if (importing) return;
    setImporting(true);
    setError('');
    try {
      await bulkImportPuneLeads(PUNE_LEADS_SEED);
      await onRefresh();
    } catch (err) {
      setError(
        err?.message ||
          'Could not import Pune leads. Make sure supabase/pune_leads_migration.sql was run.'
      );
    } finally {
      setImporting(false);
    }
  };

  const handleStatusChange = async (lead, nextStatus) => {
    setError('');
    try {
      const updates = {
        call_status: nextStatus,
        ...(nextStatus !== 'not_called' ? { last_called_at: new Date().toISOString() } : {}),
      };
      await updatePuneLead(lead.id, updates);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to update call status.');
    }
  };

  const handleCopyPhone = async (lead) => {
    try {
      await navigator.clipboard.writeText(lead.phone);
      setCopiedId(lead.id);
      setTimeout(() => setCopiedId(''), 1600);
    } catch {
      setError('Clipboard copy failed. You can select and copy the number manually.');
    }
  };

  const handleSaveNotes = async (lead) => {
    setError('');
    try {
      await updatePuneLead(lead.id, { notes: notesDraft.trim() });
      setEditingNotesId(null);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to save notes.');
    }
  };

  const handleAddLead = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (form.company_name.trim().length < 2 || form.phone.trim().length < 7) {
      setError('Enter a valid company name and phone number.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await createPuneLead({
        company_name: form.company_name.trim(),
        category: form.category,
        area: form.area.trim() || 'Pune',
        phone: form.phone.trim(),
        alternate_phone: form.alternate_phone.trim(),
        notes: form.notes.trim(),
        call_status: 'not_called',
      });
      setForm(EMPTY_LEAD);
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Could not add Pune lead.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (lead) => {
    if (!window.confirm(`Remove "${lead.company_name}" from Pune calling list?`)) return;
    setError('');
    try {
      await deletePuneLead(lead.id);
      await onRefresh();
    } catch (err) {
      setError(err?.message || 'Failed to delete lead.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">
            Pune Calling List (Work Outreach)
          </h2>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            100 verified Pune video production houses, reels/digital agencies, event firms &amp;
            studios you can pitch for freelance editing work.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {leads.length === 0 && (
            <button
              type="button"
              onClick={handleImportSeed}
              disabled={importing}
              className="inline-flex items-center gap-2 rounded-full border border-[#FF6B35]/50 bg-[#FF6B35]/15 px-4 py-2.5 text-xs font-semibold text-[#FF6B35] transition hover:bg-[#FF6B35] hover:text-white disabled:opacity-60"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Database className="h-4 w-4" />
              )}
              Load 100 Pune Contacts
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setError('');
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#FF8559]"
          >
            <Plus className="h-4 w-4" /> Add Contact
          </button>
        </div>
      </div>

      {/* Outreach Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Total Contacts
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-white">{counts.total}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Not Called
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-[#FF6B35]">
            {counts.notCalled}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Called / Follow Up
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-amber-300">
            {counts.calledOrFollowUp}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
            Interested
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold text-emerald-400">
            {counts.interested}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#141414] p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company, Pune area (Baner, Kothrud...), or phone..."
            className="w-full rounded-xl border border-white/10 bg-[#080808] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#A1A1AA]/50 focus:border-[#FF6B35] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#080808] px-3.5 py-2.5 text-xs font-semibold text-white focus:border-[#FF6B35] focus:outline-none"
        >
          <option value="All">All Categories</option>
          {PUNE_LEAD_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by call status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#080808] px-3.5 py-2.5 text-xs font-semibold text-white focus:border-[#FF6B35] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {PUNE_CALL_STATUSES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Leads List */}
      {leads.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center">
          <PhoneCall className="mx-auto h-10 w-10 text-[#FF6B35]" />
          <h3 className="mt-3 font-display text-lg font-bold text-white">
            Ready to Load 100 Pune Calling Contacts
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#A1A1AA]">
            Click <strong>Load 100 Pune Contacts</strong> above to import all 100 verified Pune
            agencies, studios, and production houses into your private Supabase table.
          </p>
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-[#A1A1AA]">
          No Pune leads match your current filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLeads.map((lead, idx) => (
            <div
              key={lead.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#141414] p-4 sm:p-5 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#FF6B35]">
                    #{String(idx + 1).padStart(3, '0')}
                  </span>
                  <h3 className="font-display text-base font-bold text-white">
                    {lead.company_name}
                  </h3>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-[#A1A1AA]">
                    {lead.category}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A1A1AA]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#FF6B35]" />
                    {lead.area}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-white">
                    <Phone className="h-3.5 w-3.5 text-[#FF6B35]" />
                    {lead.phone}
                    {lead.alternate_phone ? ` / ${lead.alternate_phone}` : ''}
                  </span>
                </div>

                {editingNotesId === lead.id ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Call notes (contact person, pitch outcome)..."
                      className="min-w-[220px] flex-1 rounded-lg border border-white/15 bg-[#080808] px-3 py-1.5 text-xs text-white focus:border-[#FF6B35] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNotes(lead)}
                      className="rounded-lg bg-[#FF6B35] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingNotesId(null)}
                      className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#A1A1AA]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
                    <span>{lead.notes || 'No call notes yet'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNotesId(lead.id);
                        setNotesDraft(lead.notes || '');
                      }}
                      className="text-[11px] font-semibold text-[#FF6B35] hover:underline"
                    >
                      Edit note
                    </button>
                  </div>
                )}
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={toTelHref(lead.phone)}
                  onClick={() => {
                    if (lead.call_status === 'not_called') {
                      handleStatusChange(lead, 'called');
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B35] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#FF8559]"
                >
                  <PhoneCall className="h-3.5 w-3.5" /> Call
                </a>

                <button
                  type="button"
                  onClick={() => handleCopyPhone(lead)}
                  aria-label={`Copy phone for ${lead.company_name}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:border-[#FF6B35]"
                >
                  {copiedId === lead.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>

                <select
                  aria-label={`Call status for ${lead.company_name}`}
                  value={lead.call_status}
                  onChange={(e) => handleStatusChange(lead, e.target.value)}
                  className="rounded-xl border border-white/10 bg-[#080808] px-3 py-2 text-xs font-semibold text-white focus:border-[#FF6B35] focus:outline-none"
                >
                  {PUNE_CALL_STATUSES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleDelete(lead)}
                  aria-label={`Delete ${lead.company_name}`}
                  className="rounded-xl border border-white/10 p-2 text-[#A1A1AA] hover:border-red-500/50 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Lead Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-xl font-bold text-white">Add Pune Contact</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#A1A1AA] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddLead} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Company / Studio Name *
                </label>
                <input
                  type="text"
                  value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  >
                    {PUNE_LEAD_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Area in Pune
                  </label>
                  <input
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    placeholder="Baner, Pune"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Primary Calling Number *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Alternate Number
                  </label>
                  <input
                    type="tel"
                    value={form.alternate_phone}
                    onChange={(e) => setForm({ ...form, alternate_phone: e.target.value })}
                    placeholder="Optional"
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Reels editing pitch, creative director contact..."
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                />
              </div>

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
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
