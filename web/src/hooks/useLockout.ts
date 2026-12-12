import { useCallback, useEffect, useState } from 'react'
import { LOCKOUT_SECONDS } from '../constants'

export function useLockout() {
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    if (!lockoutUntil) {
      setSecondsLeft(0)
      return
    }
    const tick = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000)
      if (remaining <= 0) {
        setLockoutUntil(null)
        setSecondsLeft(0)
      } else {
        setSecondsLeft(remaining)
      }
    }
    tick()
    const id = window.setInterval(tick, 250)
    return () => window.clearInterval(id)
  }, [lockoutUntil])

  const locked = lockoutUntil !== null && Date.now() < lockoutUntil

  const triggerLockout = useCallback(() => {
    setLockoutUntil(Date.now() + LOCKOUT_SECONDS * 1000)
  }, [])

  return { locked, secondsLeft, triggerLockout }
}