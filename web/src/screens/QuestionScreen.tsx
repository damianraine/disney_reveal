import { useRef, useState } from 'react'
import { GoldCard } from '../components/GoldCard'
import { MagicButton } from '../components/MagicButton'
import type { Question } from '../constants'
import { useInitialFocus } from '../hooks/useInitialFocus'
import { useLockout } from '../hooks/useLockout'
import { burstConfetti } from '../utils/confetti'
import { playChime, playSoftBuzz } from '../utils/sounds'

type Props = {
  question: Question
  number: number
  onSuccess: () => void
}

export function QuestionScreen({ question, number, onSuccess }: Props) {
  const ref = useRef<HTMLElement>(null)
  useInitialFocus(ref, question.id)
  const { locked, secondsLeft, triggerLockout } = useLockout()
  const [message, setMessage] = useState<string | null>(null)
  const [picked, setPicked] = useState<string | null>(null)

  const choose = (optionId: string) => {
    if (locked) return
    setPicked(optionId)
    if (optionId === question.correctId) {
      setMessage('Correct! ✨')
      playChime()
      burstConfetti()
      window.setTimeout(onSuccess, 1000)
      return
    }
    playSoftBuzz()
    setMessage('Not quite!')
    triggerLockout()
    setPicked(null)
  }

  return (
    <GoldCard innerRef={ref}>
      <p className="eyebrow">Question {number} of 3</p>
      <h1 className="title title--question">{question.prompt}</h1>

      {message && (
        <p
          className={`feedback ${message.startsWith('Correct') ? 'feedback--ok' : 'feedback--warn'}`}
          role="status"
        >
          {message}
          {locked && (
            <span className="countdown"> Try again in {secondsLeft}s…</span>
          )}
        </p>
      )}

      <div className="options-stack">
        {question.options.map((opt, i) => (
          <MagicButton
            key={opt.id}
            variant="secondary"
            className="option-btn"
            disabled={locked}
            autoFocusTarget={i === 0}
            aria-pressed={picked === opt.id}
            onClick={() => choose(opt.id)}
          >
            {opt.label}
          </MagicButton>
        ))}
      </div>
    </GoldCard>
  )
}