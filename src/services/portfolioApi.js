import { PORTFOLIO_MEDIA_BUCKET, isSupabaseConfigured, supabase } from '../lib/supabase';
import { validateImageFile } from '../utils/validation';

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
}

/**
 * Fetch public portfolio profile (via public_portfolio_profile view, hiding auth role).
 */
export async function fetchPublicProfile() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('public_portfolio_profile')
    .select('*')
    .maybeSingle();

  if (error) throw error;
  return data;
}

/**
 * Fetch published projects for public gallery (or all projects when includeUnpublished = true for admin).
 */
export async function fetchProjects({ includeUnpublished = false } = {}) {
  if (!isSupabaseConfigured || !supabase) return [];
  let query = supabase
    .from('projects')
    .select('*')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (!includeUnpublished) {
    query = query.eq('published', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createProject(payload) {
  assertSupabase();
  const { data, error } = await supabase
    .from('projects')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProject(id, updates) {
  assertSupabase();
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProject(id) {
  assertSupabase();
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Services CRUD
 */
export async function fetchServices() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createService(payload) {
  assertSupabase();
  const { data, error } = await supabase
    .from('services')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateService(id, updates) {
  assertSupabase();
  const { data, error } = await supabase
    .from('services')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteService(id) {
  assertSupabase();
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Testimonials CRUD
 */
export async function fetchTestimonials() {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTestimonial(payload) {
  assertSupabase();
  const { data, error } = await supabase
    .from('testimonials')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTestimonial(id, updates) {
  assertSupabase();
  const { data, error } = await supabase
    .from('testimonials')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTestimonial(id) {
  assertSupabase();
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Inquiries: Public insert (always status: 'pending'), Admin read/update/delete
 */
export async function submitInquiry(payload) {
  assertSupabase();
  const { error } = await supabase.from('inquiries').insert([
    {
      client_name: payload.client_name,
      email: payload.email,
      project_type: payload.project_type,
      budget: payload.budget,
      message: payload.message,
      status: 'pending',
    },
  ]);
  if (error) throw error;
  return { ok: true };
}

export async function fetchInquiries() {
  assertSupabase();
  const { data, error } = await supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateInquiryStatus(id, status) {
  assertSupabase();
  const { data, error } = await supabase
    .from('inquiries')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteInquiry(id) {
  assertSupabase();
  const { error } = await supabase.from('inquiries').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Pune Leads Outreach CRM (Admin only)
 */
export async function fetchPuneLeads() {
  assertSupabase();
  const { data, error } = await supabase
    .from('pune_leads')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function bulkImportPuneLeads(leads) {
  assertSupabase();
  const { data, error } = await supabase
    .from('pune_leads')
    .insert(leads)
    .select();
  if (error) throw error;
  return data || [];
}

export async function createPuneLead(payload) {
  assertSupabase();
  const { data, error } = await supabase
    .from('pune_leads')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updatePuneLead(id, updates) {
  assertSupabase();
  const { data, error } = await supabase
    .from('pune_leads')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePuneLead(id) {
  assertSupabase();
  const { error } = await supabase.from('pune_leads').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Profile settings update (Admin only; never sends role field)
 */
export async function updateAdminProfile(userId, updates) {
  assertSupabase();
  const safeUpdates = {
    full_name: updates.full_name,
    bio: updates.bio,
    editing_philosophy: updates.editing_philosophy,
    experience_years: updates.experience_years,
    projects_completed: updates.projects_completed,
    avatar_url: updates.avatar_url,
    showreel_url: updates.showreel_url,
    showreel_thumbnail_url: updates.showreel_thumbnail_url,
    hero_bg_video_url: updates.hero_bg_video_url,
    whatsapp_url: updates.whatsapp_url,
    instagram_url: updates.instagram_url,
    linkedin_url: updates.linkedin_url,
    contact_email: updates.contact_email,
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(safeUpdates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

/**
 * Upload image (thumbnail or profile photo) to Supabase Storage bucket `portfolio-media`
 */
export async function uploadMediaImage(file, folder = 'thumbnails') {
  assertSupabase();
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'avif'].includes(ext) ? ext : 'jpg';
  const uniqueName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

  const { error: uploadError } = await supabase.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .upload(uniqueName, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .getPublicUrl(uniqueName);

  return data.publicUrl;
}
