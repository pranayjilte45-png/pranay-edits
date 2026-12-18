/**
 * Validate that a URL uses http: or https: protocol to prevent XSS (javascript: / data:).
 */
export function isSafeHttpUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Parse external video URLs (YouTube, Vimeo, Google Drive, or direct MP4/WebM)
 * into structured player metadata.
 */
export function parseVideoUrl(rawUrl) {
  if (!isSafeHttpUrl(rawUrl)) {
    return { type: 'invalid', embedUrl: '', directUrl: '', thumbnailFallback: '' };
  }

  const trimmed = rawUrl.trim();
  const url = new URL(trimmed);
  const host = url.hostname.toLowerCase();

  // YouTube (watch, shorts, youtu.be, embed)
  if (host.includes('youtube.com') || host === 'youtu.be') {
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = url.pathname.slice(1).split('/')[0];
    } else if (url.pathname.startsWith('/shorts/')) {
      videoId = url.pathname.split('/shorts/')[1]?.split('/')[0] || '';
    } else if (url.pathname.startsWith('/embed/')) {
      videoId = url.pathname.split('/embed/')[1]?.split('/')[0] || '';
    } else {
      videoId = url.searchParams.get('v') || '';
    }

    if (videoId && /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        type: 'youtube',
        videoId,
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`,
        directUrl: '',
        thumbnailFallback: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      };
    }
  }

  // Vimeo
  if (host.includes('vimeo.com')) {
    const match = url.pathname.match(/\/(?:video\/)?(\d+)/);
    if (match?.[1]) {
      return {
        type: 'vimeo',
        videoId: match[1],
        embedUrl: `https://player.vimeo.com/video/${match[1]}?autoplay=1&title=0&byline=0&portrait=0`,
        directUrl: '',
        thumbnailFallback: '',
      };
    }
  }

  // Google Drive preview
  if (host.includes('drive.google.com')) {
    const match = url.pathname.match(/\/file\/d\/([^/]+)/);
    if (match?.[1]) {
      return {
        type: 'gdrive',
        videoId: match[1],
        embedUrl: `https://drive.google.com/file/d/${match[1]}/preview`,
        directUrl: '',
        thumbnailFallback: '',
      };
    }
  }

  // Direct HTML5 video file
  if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url.pathname + url.search)) {
    return {
      type: 'direct',
      embedUrl: '',
      directUrl: trimmed,
      thumbnailFallback: '',
    };
  }

  // Generic external link (fallback open in new tab or iframe attempt)
  return {
    type: 'external',
    embedUrl: trimmed,
    directUrl: '',
    thumbnailFallback: '',
  };
}
