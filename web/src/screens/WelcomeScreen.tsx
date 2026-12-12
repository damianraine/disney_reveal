import { useRef } from 'react'
import { GoldCard } from '../components/GoldCard'
import { MagicButton } from '../components/MagicButton'
import { useInitialFocus } from '../hooks/useInitialFocus'

type Props = { onConfirm: () => void }

export function WelcomeScreen({ onConfirm }: Props) {
  const ref = useRef<HTMLElement>(null)
  useInitialFocus(ref, 'welcome')

  return (
    <GoldCard innerRef={ref}>
      <p className="eyebrow">A very secret surprise</p>
      <h1 className="title">Welcome, brave explorers!</h1>
      <p className="lead">
        Joey, Indie-Rose and Jasmine — confirm you are FaceTiming each other
        before you continue.
      </p>
      <div className="actions">
        <MagicButton autoFocusTarget onClick={onConfirm}>
          Confirm ✨
        </MagicButton>
      </div>
    </GoldCard>
  )
}