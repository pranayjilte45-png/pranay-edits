import {
  Clapperboard,
  Compass,
  Film,
  Megaphone,
  Palette,
  Smartphone,
  Sparkles,
  Video,
  Wand2,
} from 'lucide-react';

const ICON_MAP = {
  Smartphone,
  Film,
  Compass,
  Sparkles,
  Megaphone,
  Palette,
  Clapperboard,
  Video,
  Wand2,
};

export default function DynamicIcon({ name, className = 'h-6 w-6' }) {
  const IconComponent = ICON_MAP[name] || Film;
  return <IconComponent className={className} aria-hidden="true" />;
}
