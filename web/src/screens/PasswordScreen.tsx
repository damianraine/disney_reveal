import { useEffect, useRef, useState } from 'react'
import { GoldCard } from '../components/GoldCard'
import { LetterKeyboard } from '../components/LetterKeyboard'
import { MagicButton } from '../components/MagicButton'
import { PASSWORD_NORMALIZED } from '../constants'
import { useInitialFocus } from '../hooks/useInitialFocus'
import { useLockout } from '../hooks/useLockout'
import { burstConfetti } from '../utils/confetti'
import { isTvDevice, prefersLetterTiles } from '../utils/device'
import { playChime, playSoftBuzz } from '../utils/sounds'

type Props = {
  onSuccess: () => void
}

function normalizePassword(raw: string) {
  return raw.trim().toUpperCase()
}

export function PasswordScreen({ onSuccess }: Props) {
  const ref = useRef<HTMLElement>(null)
  useInitialFocus(ref, 'password')
  const [textValue, setTextValue] = useState('')
  const [tileValue, setTileValue] = useState('')
  const [tv, setTv] = useState(prefersLetterTiles)
  const [useTiles, setUseTiles] = useState(prefersLetterTiles)

  useEffect(() => {
    const apply = () => {
      const tvMode = isTvDevice()
      setTv(tvMode)
      setUseTiles(tvMode)
    }
    apply()
    window.addEventListener('secretsurprise:device', apply)
    return () => window.removeEventListener('secretsurprise:device', apply)
  }, [])

  const { locked, secondsLeft, triggerLockout } = useLockout()
  const [message, setMessage] = useState<string | null>(null)

  const attempt = (raw: string) => {
    if (locked) return
    const normalized = normalizePassword(raw)
    if (normalized === PASSWORD_NORMALIZED) {
      setMessage(null)
      playChime()
      burstConfetti()
      window.setTimeout(onSuccess, 900)
      return
    }
    playSoftBuzz()
    setMessage('Not quite! Put your letters together and try again.')
    triggerLockout()
    setTextValue('')
    setTileValue('')
  }

  return (
    <GoldCard innerRef={ref}>
      <p className="eyebrow">The secret word</p>
      <h1 className="title">Enter the password</h1>
      <p className="lead">
        Combine the letters from your treasure hunt into one magical word.
      </p>

      {message && (
        <p className="feedback feedback--warn" role="alert">
          {message}
          {locked && (
            <span className="countdown"> Try again in {secondsLeft}s…</span>
          )}
        </p>
      )}

      {tv && (
        <div className="input-mode-toggle">
          <MagicButton
            variant={useTiles ? 'primary' : 'secondary'}
            disabled={locked}
            onClick={() => setUseTiles(true)}
          >
            Letter tiles (remote)
          </MagicButton>
          <MagicButton
            variant={!useTiles ? 'primary' : 'secondary'}
            disabled={locked}
            onClick={() => setUseTiles(false)}
          >
            Keyboard
          </MagicButton>
        </div>
      )}

      {useTiles ? (
        <LetterKeyboard
          value={tileValue}
          onChange={setTileValue}
          onSubmit={() => attempt(tileValue)}
          disabled={locked}
        />
      ) : (
        <div className="password-form">
          <label className="sr-only" htmlFor="secret-password">
            Secret password
          </label>
          <input
            id="secret-password"
            className="text-input"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="go"
            disabled={locked}
            value={textValue}
            data-autofocus="true"
            onChange={(e) => setTextValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') attempt(textValue)
            }}
          />
          <MagicButton
            disabled={locked || textValue.trim().length === 0}
            onClick={() => attempt(textValue)}
          >
            Submit ✨
          </MagicButton>
        </div>
      )}
    </GoldCard>
  )
}