import { isSafeHttpUrl } from './video';

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

export function validateInquiryForm(values) {
  const errors = {};
  const clientName = values.client_name?.trim() || '';
  const email = values.email?.trim() || '';
  const projectType = values.project_type?.trim() || '';
  const budget = values.budget?.trim() || '';
  const message = values.message?.trim() || '';

  if (clientName.length < 2) {
    errors.client_name = 'Please enter your name (at least 2 characters).';
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!projectType) {
    errors.project_type = 'Please select a project category.';
  }
  if (!budget) {
    errors.budget = 'Please select a budget range.';
  }
  if (message.length < 10) {
    errors.message = 'Please describe your project in at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      client_name: clientName,
      email,
      project_type: projectType,
      budget,
      message,
    },
  };
}

export function validateProjectForm(values) {
  const errors = {};
  const title = values.title?.trim() || '';
  const description = values.description?.trim() || '';
  const category = values.category?.trim() || '';
  const videoUrl = values.video_url?.trim() || '';
  const thumbnailUrl = values.thumbnail_url?.trim() || '';

  if (title.length < 2) {
    errors.title = 'Title must be at least 2 characters.';
  }
  if (description.length < 5) {
    errors.description = 'Description must be at least 5 characters.';
  }
  if (!category) {
    errors.category = 'Please choose a category.';
  }
  if (!isSafeHttpUrl(videoUrl)) {
    errors.video_url = 'Enter a valid http(s) YouTube, Vimeo, or video URL.';
  }
  if (thumbnailUrl && !isSafeHttpUrl(thumbnailUrl)) {
    errors.thumbnail_url = 'Thumbnail URL must start with http:// or https://.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'Only JPG, PNG, WebP, or AVIF images are allowed.',
    };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 5 MB or less.',
    };
  }
  return { valid: true, error: null };
}
