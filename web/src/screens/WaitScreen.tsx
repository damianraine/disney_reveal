import { useRef } from 'react'
import { GoldCard } from '../components/GoldCard'
import { MagicButton } from '../components/MagicButton'
import { useInitialFocus } from '../hooks/useInitialFocus'

type Props = { onConfirm: () => void }

export function WaitScreen({ onConfirm }: Props) {
  const ref = useRef<HTMLElement>(null)
  useInitialFocus(ref, 'wait')

  return (
    <GoldCard innerRef={ref}>
      <p className="eyebrow">Almost there…</p>
      <h1 className="title">Have you all made it here?</h1>
      <p className="lead">Wait until you have! Then press confirm together.</p>
      <div className="actions">
        <MagicButton autoFocusTarget onClick={onConfirm}>
          We're all here — play the message! ✨
        </MagicButton>
      </div>
    </GoldCard>
  )
}