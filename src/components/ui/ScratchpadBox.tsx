import { useEffect, useId, useRef, useState } from 'react';
import { PenLine, Trash2 } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { MAX_NOTE_LENGTH, type ValidNoteKey } from '../../lib/storage';

interface ScratchpadBoxProps {
  noteKey: ValidNoteKey;
  label: string;
  placeholder?: string;
}

export function ScratchpadBox({
  noteKey,
  label,
  placeholder = 'Tactical notes: track Ch. 3/8/9 dress lock-ins, Eligor Steal reminders, Hard Mode MP plans, or Combat Simulator loadouts…',
}: ScratchpadBoxProps) {
  const { state, setNote, authGeneration, getAuthGeneration } = useGuideProgress();
  const savedText = state.notes[noteKey] ?? '';
  const [draft, setDraft] = useState(savedText);
  const draftRef = useRef(draft);
  const dirtyRef = useRef(false);
  const draftGenRef = useRef(authGeneration);
  const timerRef = useRef<number | null>(null);
  const textareaId = useId();

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDraft(savedText);
    draftRef.current = savedText;
    dirtyRef.current = false;
    draftGenRef.current = authGeneration;
  }, [savedText, noteKey, authGeneration]);

  useEffect(() => {
    const flushIfDirty = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (dirtyRef.current && draftGenRef.current === getAuthGeneration()) {
        dirtyRef.current = false;
        setNote(noteKey, draftRef.current, draftGenRef.current);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushIfDirty();
      }
    };

    window.addEventListener('pagehide', flushIfDirty);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('pagehide', flushIfDirty);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      flushIfDirty();
    };
  }, [noteKey, setNote, getAuthGeneration]);

  const flushDraft = (value: string, gen: number) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    dirtyRef.current = false;
    setNote(noteKey, value, gen);
  };

  const handleChange = (value: string) => {
    const clipped = value.slice(0, MAX_NOTE_LENGTH);
    const gen = getAuthGeneration();
    draftGenRef.current = gen;
    draftRef.current = clipped;
    dirtyRef.current = true;
    setDraft(clipped);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      flushDraft(clipped, gen);
    }, 350);
  };

  const handleClear = () => {
    const gen = getAuthGeneration();
    draftGenRef.current = gen;
    draftRef.current = '';
    dirtyRef.current = false;
    setDraft('');
    flushDraft('', gen);
  };

  return (
    <section className="mako-plate border-l-[3px] border-l-[var(--accent-mako)] p-3.5 sm:p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor={textareaId}
          className="inline-flex items-center gap-2 font-hud text-sm font-bold uppercase tracking-wider text-[var(--accent-mako-strong)]"
        >
          <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </label>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
            {draft.length.toLocaleString()} / {MAX_NOTE_LENGTH.toLocaleString()}
          </span>
          {draft.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="mako-btn-ghost mako-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>
      <textarea
        id={textareaId}
        rows={3}
        value={draft}
        maxLength={MAX_NOTE_LENGTH}
        placeholder={placeholder}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={() => {
          if (dirtyRef.current) {
            flushDraft(draftRef.current, draftGenRef.current);
          }
        }}
        className="mako-control w-full resize-y px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
      />
    </section>
  );
}
