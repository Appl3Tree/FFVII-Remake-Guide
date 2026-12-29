import { memo } from 'react';
import { Check } from 'lucide-react';

interface MakoCheckboxProps {
  id?: string;
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
}

/**
 * Mako Reactor check cell with genuine 44x44px native <input type="checkbox"> hit target.
 */
export const MakoCheckbox = memo(function MakoCheckbox({
  id,
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: MakoCheckboxProps) {
  return (
    <span className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={ariaLabel}
        className="peer absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-flex h-6 w-6 items-center justify-center rounded-[2px] border-2 transition-all peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent-mako)] ${
          checked
            ? 'border-[var(--accent-mako-strong)] bg-[var(--accent-mako)] text-[var(--accent-mako-ink)] shadow-[0_0_10px_-2px_var(--mako-glow-strong)]'
            : 'border-[var(--border-control)] bg-[var(--bg-inset)] text-transparent shadow-[inset_0_1px_2px_rgba(2,6,16,0.35)] peer-hover:border-[var(--accent-mako)]'
        }`}
      >
        <Check className="h-3.5 w-3.5 stroke-[3]" />
      </span>
    </span>
  );
});
