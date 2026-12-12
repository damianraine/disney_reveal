import { useCallback, useEffect, useState } from 'react'
import { STEP_ORDER, STORAGE_KEY, type StepId } from '../constants'

function readStoredStep(): StepId {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw && STEP_ORDER.includes(raw as StepId)) {
      return raw as StepId
    }
  } catch {
  }
  return 'welcome'
}

export function useProgress() {
  const [step, setStepState] = useState<StepId>(() => readStoredStep())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, step)
    } catch {
    }
  }, [step])

  const setStep = useCallback((next: StepId) => {
    setStepState(next)
  }, [])

  const advance = useCallback(() => {
    const idx = STEP_ORDER.indexOf(step)
    if (idx >= 0 && idx < STEP_ORDER.length - 1) {
      setStepState(STEP_ORDER[idx + 1])
    }
  }, [step])

  const reset = useCallback(() => {
    setStepState('welcome')
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
    }
  }, [])

  return { step, setStep, advance, reset }
}