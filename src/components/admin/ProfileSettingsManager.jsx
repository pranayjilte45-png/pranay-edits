import { CheckCircle2, Loader2, Save, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateAdminProfile, uploadMediaImage } from '../../services/portfolioApi';

export default function ProfileSettingsManager() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    bio: '',
    editing_philosophy: '',
    experience_years: '',
    projects_completed: '',
    avatar_url: '',
    showreel_url: '',
    showreel_thumbnail_url: '',
    hero_bg_video_url: '',
    whatsapp_url: '',
    instagram_url: '',
    linkedin_url: '',
    contact_email: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        bio: profile.bio || '',
        editing_philosophy: profile.editing_philosophy || '',
        experience_years: profile.experience_years || '4+ Years',
        projects_completed: profile.projects_completed || '120+',
        avatar_url: profile.avatar_url || '',
        showreel_url: profile.showreel_url || '',
        showreel_thumbnail_url: profile.showreel_thumbnail_url || '',
        hero_bg_video_url: profile.hero_bg_video_url || '',
        whatsapp_url: profile.whatsapp_url || '',
        instagram_url: profile.instagram_url || '',
        linkedin_url: profile.linkedin_url || '',
        contact_email: profile.contact_email || profile.email || '',
      });
    }
  }, [profile]);

  const handleImageUpload = async (e, field, folder) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setStatus(null);
    try {
      const url = await uploadMediaImage(file, folder);
      setForm((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setStatus({ type: 'error', text: err?.message || 'Image upload failed.' });
    } finally {
      setUploadingField('');
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id || saving) return;

    setSaving(true);
    setStatus(null);
    try {
      await updateAdminProfile(user.id, form);
      await refreshProfile();
      setStatus({ type: 'success', text: 'Profile, showreel, and social links updated!' });
    } catch (err) {
      setStatus({ type: 'error', text: err?.message || 'Failed to save profile settings.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-white">Profile &amp; Site Settings</h2>
        <p className="mt-1 text-sm text-[#A1A1AA]">
          Update your About introduction, Showreel video URL, profile photo, and social channels.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identity & Introduction */}
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-white">Identity &amp; Introduction</h3>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Display Name
              </label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Experience Metric
              </label>
              <input
                type="text"
                value={form.experience_years}
                onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                placeholder="4+ Years"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Projects Metric
              </label>
              <input
                type="text"
                value={form.projects_completed}
                onChange={(e) => setForm({ ...form, projects_completed: e.target.value })}
                placeholder="120+"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Profile Photo URL
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={form.avatar_url}
                onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#FF6B35]">
                {uploadingField === 'avatar_url' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" /> Upload Photo
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleImageUpload(e, 'avatar_url', 'avatars')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Personal Introduction (About Section)
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Editing Philosophy
            </label>
            <textarea
              rows={3}
              value={form.editing_philosophy}
              onChange={(e) => setForm({ ...form, editing_philosophy: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
            />
          </div>
        </div>

        {/* Showreel & Hero Media */}
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-white">Showreel &amp; Hero Media</h3>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Showreel Video URL (YouTube, Vimeo, or MP4)
            </label>
            <input
              type="url"
              value={form.showreel_url}
              onChange={(e) => setForm({ ...form, showreel_url: e.target.value })}
              placeholder="https://youtube.com/watch?v=..."
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Showreel Custom Thumbnail
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={form.showreel_thumbnail_url}
                onChange={(e) => setForm({ ...form, showreel_thumbnail_url: e.target.value })}
                placeholder="https://..."
                className="flex-1 rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:border-[#FF6B35]">
                {uploadingField === 'showreel_thumbnail_url' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" /> Upload Poster
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handleImageUpload(e, 'showreel_thumbnail_url', 'showreel')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Hero Background Ambient Video URL (Optional direct .mp4/.webm)
            </label>
            <input
              type="url"
              value={form.hero_bg_video_url}
              onChange={(e) => setForm({ ...form, hero_bg_video_url: e.target.value })}
              placeholder="https://cdn.example.com/ambient-reel.mp4"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
            />
          </div>
        </div>

        {/* Social & Contact Links */}
        <div className="rounded-2xl border border-white/10 bg-[#141414] p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-white">Social &amp; Contact Links</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Public Contact Email
              </label>
              <input
                type="email"
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                placeholder="contact@pranayedits.com"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                WhatsApp Link (wa.me/...)
              </label>
              <input
                type="url"
                value={form.whatsapp_url}
                onChange={(e) => setForm({ ...form, whatsapp_url: e.target.value })}
                placeholder="https://wa.me/919999999999"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Instagram URL
              </label>
              <input
                type="url"
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                placeholder="https://instagram.com/pranay.edits"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={form.linkedin_url}
                onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
                placeholder="https://linkedin.com/in/pranay-edits"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080808] px-4 py-2.5 text-sm text-white focus:border-[#FF6B35] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {status && (
          <div
            className={`flex items-center gap-2 rounded-xl border p-4 text-sm ${
              status.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/40 bg-red-500/10 text-red-200'
            }`}
          >
            {status.type === 'success' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
            {status.text}
          </div>
        )}

        <button
          type="submit"
          disabled={saving || Boolean(uploadingField)}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#FF8559] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile Settings
        </button>
      </form>
    </div>
  );
}
