import { LETTER_ROWS } from '../constants'
import { MagicButton } from './MagicButton'
import './LetterKeyboard.css'

type Props = {
  value: string
  onChange: (next: string) => void
  onSubmit: () => void
  disabled?: boolean
  maxLength?: number
}

export function LetterKeyboard({
  value,
  onChange,
  onSubmit,
  disabled,
  maxLength = 12,
}: Props) {
  const addLetter = (letter: string) => {
    if (disabled || value.length >= maxLength) return
    onChange(value + letter)
  }

  return (
    <div className="letter-keyboard">
      <article className="letter-display" aria-live="polite">
        {value.length === 0 ? (
          <span className="letter-placeholder">Type your secret word…</span>
        ) : (
          value.split('').map((ch, i) => (
            <span key={`${ch}-${i}`} className="letter-slot">
              {ch}
            </span>
          ))
        )}
      </article>
      <div className="letter-grid" role="group" aria-label="On-screen letter keyboard">
        {LETTER_ROWS.map((row, ri) => (
          <div key={ri} className="letter-row">
            {row.map((letter) => (
              <MagicButton
                key={letter}
                variant="tile"
                disabled={disabled}
                onClick={() => addLetter(letter)}
                aria-label={`Letter ${letter}`}
              >
                {letter}
              </MagicButton>
            ))}
          </div>
        ))}
      </div>
      <div className="letter-actions">
        <MagicButton
          variant="secondary"
          disabled={disabled || value.length === 0}
          onClick={() => onChange(value.slice(0, -1))}
        >
          Delete
        </MagicButton>
        <MagicButton
          variant="secondary"
          disabled={disabled || value.length === 0}
          onClick={() => onChange('')}
        >
          Clear
        </MagicButton>
        <MagicButton
          variant="primary"
          disabled={disabled || value.trim().length === 0}
          onClick={onSubmit}
        >
          Submit ✨
        </MagicButton>
      </div>
    </div>
  )
}