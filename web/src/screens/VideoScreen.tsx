import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MagicButton } from '../components/MagicButton'
import './VideoScreen.css'

const VIDEO_SRC = `${import.meta.env.BASE_URL}assets/reveal.mp4`

type Props = {
  playNonce: number
  onBack?: () => void
}

export function VideoScreen({ playNonce, onBack }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [started, setStarted] = useState(false)
  const [ended, setEnded] = useState(false)
  const [error, setError] = useState(false)
  const lastNonce = useRef(0)

  const play = useCallback(async () => {
    const vid = videoRef.current
    if (!vid) return
    setError(false)
    setEnded(false)
    vid.currentTime = 0
    try {
      await vid.play()
      setStarted(true)
    } catch {
      setError(true)
      setStarted(false)
    }
  }, [])

  useLayoutEffect(() => {
    if (playNonce > 0 && playNonce !== lastNonce.current) {
      lastNonce.current = playNonce
      void play()
    }
  }, [playNonce, play])

  useEffect(() => {
    const btn = wrapRef.current?.querySelector<HTMLElement>(
      '[data-autofocus="true"]',
    )
    btn?.focus()
  }, [started, ended, error])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key === 'BrowserBack') && onBack && !started) {
        onBack()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack, started])

  return (
    <div className="video-stage" ref={wrapRef}>
      {!started && !error && (
        <div className="video-gate video-gate--overlay">
          <p className="video-gate-text">Your magical message is ready.</p>
          <MagicButton autoFocusTarget onClick={play}>
            Play reveal 🎬
          </MagicButton>
        </div>
      )}
      <video
        ref={videoRef}
        className="reveal-video"
        src={VIDEO_SRC}
        playsInline
        controls={false}
        onEnded={() => setEnded(true)}
        onError={() => setError(true)}
      />
      {ended && (
        <div className="video-overlay">
          <p className="video-end-text">✨ Merry Christmas, adventurers! ✨</p>
          <MagicButton autoFocusTarget onClick={play}>
            Replay ✨
          </MagicButton>
        </div>
      )}
      {error && (
        <div className="video-overlay">
          <p className="feedback feedback--warn">Video had trouble playing.</p>
          <MagicButton autoFocusTarget onClick={play}>
            Try again
          </MagicButton>
        </div>
      )}
    </div>
  )
}