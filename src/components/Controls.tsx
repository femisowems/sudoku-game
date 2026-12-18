interface ControlsProps {
  notesMode: boolean
  canUndo: boolean
  canRedo: boolean
  disabled: boolean
  remaining: number[] // index 1..9
  onDigit: (digit: number) => void
  onToggleNotes: () => void
  onErase: () => void
  onUndo: () => void
  onRedo: () => void
  onHint: () => void
}

const actionClass =
  'flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl bg-teal-700/5 px-1 py-2 text-xs font-semibold text-teal-900 transition hover:bg-teal-700/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-35 dark:bg-teal-100/5 dark:text-teal-100 dark:hover:bg-teal-100/10 dark:focus-visible:ring-teal-300'

function Icon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  )
}

export default function Controls({
  notesMode,
  canUndo,
  canRedo,
  disabled,
  remaining,
  onDigit,
  onToggleNotes,
  onErase,
  onUndo,
  onRedo,
  onHint,
}: ControlsProps) {
  return (
    <div className="w-full">
      <div className="grid grid-cols-5 gap-2" role="group" aria-label="Game actions">
        <button type="button" className={actionClass} onClick={onUndo} disabled={!canUndo || disabled} aria-label="Undo">
          <Icon path="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
          Undo
        </button>
        <button type="button" className={actionClass} onClick={onRedo} disabled={!canRedo || disabled} aria-label="Redo">
          <Icon path="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
          Redo
        </button>
        <button type="button" className={actionClass} onClick={onErase} disabled={disabled} aria-label="Erase selected cell">
          <Icon path="m7 21-4.3-4.3a2.4 2.4 0 0 1 0-3.4l9.6-9.6a2.4 2.4 0 0 1 3.4 0l5.6 5.6a2.4 2.4 0 0 1 0 3.4L13 21M7 21h14" />
          Erase
        </button>
        <button
          type="button"
          className={`${actionClass} ${notesMode ? 'bg-teal-600 text-white hover:bg-teal-600 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-500' : ''}`}
          onClick={onToggleNotes}
          disabled={disabled}
          aria-pressed={notesMode}
          aria-label={`Notes mode ${notesMode ? 'on' : 'off'}`}
        >
          <Icon path="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          Notes {notesMode ? 'on' : 'off'}
        </button>
        <button type="button" className={actionClass} onClick={onHint} disabled={disabled} aria-label="Use a hint">
          <Icon path="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2Z" />
          Hint
        </button>
      </div>

      <div className="mt-3 grid grid-cols-9 gap-1.5 sm:gap-2" role="group" aria-label="Number pad">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => onDigit(digit)}
            disabled={disabled || remaining[digit] === 0}
            aria-label={`Enter ${digit}${remaining[digit] === 0 ? ', complete' : `, ${remaining[digit]} remaining`}`}
            className="flex min-h-14 flex-col items-center justify-center rounded-xl bg-white text-2xl font-semibold text-teal-800 shadow-sm ring-1 ring-teal-900/10 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-30 dark:bg-teal-900/70 dark:text-teal-100 dark:ring-teal-100/15 dark:hover:bg-teal-900 dark:focus-visible:ring-teal-300"
          >
            {digit}
            <span aria-hidden="true" className="text-[0.6rem] font-medium leading-none text-teal-700/60 dark:text-teal-200/60">
              {remaining[digit] > 0 ? remaining[digit] : '✓'}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
