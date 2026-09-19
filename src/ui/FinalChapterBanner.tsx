import { useEffect, useState } from 'react';

export function FinalChapterBanner({ onDismiss }: { onDismiss?: () => void }) {
  const [phase, setPhase] = useState<'enter' | 'show' | 'exit'>('enter');

  useEffect(() => {
    const enterTimer = window.setTimeout(() => setPhase('show'), 50);
    const exitTimer = window.setTimeout(() => setPhase('exit'), 4000);
    const cleanTimer = window.setTimeout(() => onDismiss?.(), 4800);
    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(cleanTimer);
    };
  }, [onDismiss]);

  return (
    <div
      className={`final-chapter-banner final-chapter-banner--${phase}`}
      role="status"
      aria-live="polite"
      onClick={() => { setPhase('exit'); window.setTimeout(() => onDismiss?.(), 600); }}
    >
      <div className="final-chapter-banner__inner">
        <div className="final-chapter-banner__sparkles" aria-hidden="true">✨</div>
        <p className="final-chapter-banner__tag">FINAL CHAPTER</p>
        <h1 className="final-chapter-banner__title">Chapter 5</h1>
        <h2 className="final-chapter-banner__subtitle">The Starlight Keepsake</h2>
        <p className="final-chapter-banner__tagline">A town full of memories, a keepsake for home</p>
        <div className="final-chapter-banner__sparkles" aria-hidden="true">✨</div>
      </div>
    </div>
  );
}
