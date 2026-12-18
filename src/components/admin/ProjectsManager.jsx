import {
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { PROJECT_CATEGORIES } from '../../lib/constants';
import {
  createProject,
  deleteProject,
  updateProject,
  uploadMediaImage,
} from '../../services/portfolioApi';
import { validateProjectForm } from '../../utils/validation';

const EMPTY_PROJECT = {
  title: '',
  description: '',
  category: PROJECT_CATEGORIES[0],
  thumbnail_url: '',
  video_url: '',
  featured: false,
  published: true,
};

export default function ProjectsManager({ projects, onRefresh }) {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setErrors({});
    setFeedback('');
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      description: project.description,
      category: project.category,
      thumbnail_url: project.thumbnail_url || '',
      video_url: project.video_url,
      featured: Boolean(project.featured),
      published: Boolean(project.published),
    });
    setErrors({});
    setFeedback('');
    setModalOpen(true);
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback('');
    try {
      const publicUrl = await uploadMediaImage(file, 'thumbnails');
      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
    } catch (err) {
      setFeedback(err?.message || 'Failed to upload thumbnail.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    const validation = validateProjectForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    setFeedback('');
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        thumbnail_url: form.thumbnail_url.trim(),
        video_url: form.video_url.trim(),
        featured: form.featured,
        published: form.published,
        author_id: user?.id || null,
      };

      if (editingId) {
        await updateProject(editingId, payload);
      } else {
        await createProject(payload);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFeedback(err?.message || 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (project) => {
    try {
      await updateProject(project.id, { published: !project.published });
      await onRefresh();
    } catch (err) {
      setFeedback(err?.message || 'Failed to update publish status.');
    }
  };

  const handleToggleFeatured = async (project) => {
    try {
      await updateProject(project.id, { featured: !project.featured });
      await onRefresh();
    } catch (err) {
      setFeedback(err?.message || 'Failed to update featured flag.');
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.title}" permanently?`)) return;
    try {
      await deleteProject(project.id);
      await onRefresh();
    } catch (err) {
      setFeedback(err?.message || 'Failed to delete project.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Projects</h2>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Upload thumbnails to Supabase Storage and link external YouTube, Vimeo, or MP4 videos.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#FF8559]"
        >
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      {feedback && !modalOpen && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
          {feedback}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-10 text-center text-sm text-[#A1A1AA]">
          No projects yet. Click &ldquo;Add Project&rdquo; to publish your first edit.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141414] p-5"
            >
              <div className="flex gap-4">
                <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-[#080808]">
                  {project.thumbnail_url ? (
                    <img
                      src={project.thumbnail_url}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[11px] text-[#A1A1AA]">
                      No Thumb
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#FF6B35]">
                    {project.category}
                  </span>
                  <h3 className="truncate font-display text-base font-bold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#A1A1AA]">{project.description}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublished(project)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      project.published
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-white/10 text-[#A1A1AA]'
                    }`}
                  >
                    {project.published ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Draft
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(project)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      project.featured
                        ? 'bg-[#FF6B35]/20 text-[#FF6B35]'
                        : 'bg-white/5 text-[#A1A1AA]'
                    }`}
                  >
                    <Star className={`h-3.5 w-3.5 ${project.featured ? 'fill-current' : ''}`} />
                    Featured
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(project)}
                    aria-label={`Edit ${project.title}`}
                    className="rounded-lg border border-white/10 p-2 text-[#A1A1AA] hover:border-white/30 hover:text-white"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    aria-label={`Delete ${project.title}`}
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#141414] p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-xl font-bold text-white">
                {editingId ? 'Edit Project' : 'Add New Project'}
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
                  Project Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  required
                />
                {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Video URL (YouTube / Vimeo / MP4) *
                  </label>
                  <input
                    type="url"
                    value={form.video_url}
                    onChange={(e) => setForm({ ...form, video_url: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                    required
                  />
                  {errors.video_url && (
                    <p className="mt-1 text-xs text-red-400">{errors.video_url}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Thumbnail Image (Upload to Supabase Storage or Paste URL)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={form.thumbnail_url}
                    onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#FF6B35]">
                    {uploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" /> Upload Image
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleThumbnailUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                {errors.thumbnail_url && (
                  <p className="mt-1 text-xs text-red-400">{errors.thumbnail_url}</p>
                )}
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
                {errors.description && (
                  <p className="mt-1 text-xs text-red-400">{errors.description}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-[#FF6B35]"
                  />
                  Mark as Featured
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-white">
                  <input
                    type="checkbox"
                    checked={form.published}
                    onChange={(e) => setForm({ ...form, published: e.target.checked })}
                    className="h-4 w-4 accent-[#FF6B35]"
                  />
                  Publish on Live Portfolio
                </label>
              </div>

              {feedback && (
                <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-200">
                  {feedback}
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
                  disabled={saving || uploading}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-6 py-2 text-xs font-semibold text-white hover:bg-[#FF8559] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
