import { ArrowLeft, Film } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-4 text-center text-white">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#FF6B35]/40 bg-[#141414] text-[#FF6B35]">
        <Film className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-[#FF6B35]">
        Error 404 // Scene Missing
      </p>
      <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        FRAME NOT FOUND
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#A1A1AA]">
        The reel or route you are looking for was cut from the final timeline or moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#FF6B35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#FF8559]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to PRANAY EDITS
      </Link>
    </div>
  );
}
