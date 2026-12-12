import { useEffect, type RefObject } from 'react'

export function useInitialFocus(
  containerRef: RefObject<HTMLElement | null>,
  focusKey: string,
) {
  useEffect(() => {
    const t = window.setTimeout(() => {
      const root = containerRef.current
      if (!root) return
      const target =
        root.querySelector<HTMLElement>('[data-autofocus="true"]') ??
        root.querySelector<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        )
      target?.focus()
    }, 120)
    return () => window.clearTimeout(t)
  }, [containerRef, focusKey])
}