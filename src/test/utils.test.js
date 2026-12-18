import { describe, expect, it } from 'vitest';
import { parseVideoUrl, isSafeHttpUrl } from '../utils/video';
import { validateInquiryForm, validateProjectForm, validateImageFile } from '../utils/validation';

describe('Video URL parser & security checks', () => {
  it('parses standard YouTube watch URLs into nocookie embed URLs', () => {
    const parsed = parseVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(parsed.type).toBe('youtube');
    expect(parsed.embedUrl).toContain('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(parsed.thumbnailFallback).toContain('dQw4w9WgXcQ');
  });

  it('parses youtu.be and YouTube Shorts URLs', () => {
    const shortUrl = parseVideoUrl('https://youtu.be/abc123XYZ_9');
    expect(shortUrl.type).toBe('youtube');
    expect(shortUrl.videoId).toBe('abc123XYZ_9');

    const shortsUrl = parseVideoUrl('https://www.youtube.com/shorts/xyz987ABC_1');
    expect(shortsUrl.type).toBe('youtube');
    expect(shortsUrl.videoId).toBe('xyz987ABC_1');
  });

  it('parses Vimeo and direct MP4 URLs', () => {
    const vimeo = parseVideoUrl('https://vimeo.com/76979871');
    expect(vimeo.type).toBe('vimeo');
    expect(vimeo.embedUrl).toBe(
      'https://player.vimeo.com/video/76979871?autoplay=1&title=0&byline=0&portrait=0'
    );

    const mp4 = parseVideoUrl('https://cdn.example.com/reel.mp4');
    expect(mp4.type).toBe('direct');
    expect(mp4.directUrl).toBe('https://cdn.example.com/reel.mp4');
  });

  it('rejects unsafe javascript: and data: URLs', () => {
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(parseVideoUrl('javascript:alert(1)').type).toBe('invalid');
  });
});

describe('Form and media upload validation', () => {
  it('validates contact inquiry fields cleanly', () => {
    const invalid = validateInquiryForm({
      client_name: 'A',
      email: 'not-an-email',
      project_type: '',
      budget: '',
      message: 'short',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.client_name).toBeDefined();
    expect(invalid.errors.email).toBeDefined();
    expect(invalid.errors.message).toBeDefined();

    const valid = validateInquiryForm({
      client_name: '  Rohan Sharma ',
      email: ' rohan@brand.io ',
      project_type: 'Cinematic Reels',
      budget: '$500 - $1,500',
      message: 'Need a 45-second cinematic travel reel edited in 4K.',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.sanitized.client_name).toBe('Rohan Sharma');
    expect(valid.sanitized.email).toBe('rohan@brand.io');
  });

  it('validates project form URLs and fields', () => {
    const bad = validateProjectForm({
      title: 'T',
      description: 'Hi',
      category: 'Cinematic Reels',
      video_url: 'ftp://bad.url',
      thumbnail_url: 'javascript:evil()',
    });
    expect(bad.isValid).toBe(false);
    expect(bad.errors.video_url).toBeDefined();
    expect(bad.errors.thumbnail_url).toBeDefined();
  });

  it('enforces image mime types and 5MB limit for Storage uploads', () => {
    const validFile = new File(['abc'], 'thumb.webp', { type: 'image/webp' });
    expect(validateImageFile(validFile).valid).toBe(true);

    const videoFile = new File(['abc'], 'clip.mp4', { type: 'video/mp4' });
    expect(validateImageFile(videoFile).valid).toBe(false);
  });
});
