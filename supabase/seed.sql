-- ============================================================================
-- PRANAY EDITS - OPTIONAL STARTER SERVICES SEED
-- Run AFTER creating your admin user in Authentication -> Users and promoting
-- their role to 'admin' in public.profiles:
--   update public.profiles set role = 'admin' where email = 'your-email@example.com';
-- ============================================================================

insert into public.services (title, description, icon, sort_order)
select title, description, icon, sort_order
from (
  values
    (
      'Instagram Reels Editing',
      'High-retention vertical cuts with kinetic typography, rhythmic speed-ramps, and crisp sound design built for algorithm reach.',
      'Smartphone',
      1
    ),
    (
      'Cinematic Video Editing',
      'Narrative-driven long-form and short-form films crafted with intentional pacing, seamless transitions, and dramatic emotional arcs.',
      'Film',
      2
    ),
    (
      'Travel Editing',
      'Immersive travel films combining hyperlapses, whip-pan choreography, foley layering, and sweeping cinematic color palettes.',
      'Compass',
      3
    ),
    (
      'Event Editing',
      'Dynamic aftermovies and highlight reels capturing live energy, speaker moments, and crowd atmosphere for brands and creators.',
      'Sparkles',
      4
    ),
    (
      'Promotional Editing',
      'Conversion-focused brand commercials and product launch films engineered to hook viewers in the first three seconds.',
      'Megaphone',
      5
    ),
    (
      'Color Grading',
      'Film-emulation LUT workflows, skin-tone balancing, and mood-specific color grading in DaVinci/Lightroom/Premiere pipelines.',
      'Palette',
      6
    )
) as v(title, description, icon, sort_order)
where not exists (select 1 from public.services);
