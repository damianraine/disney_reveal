import type { ReactNode } from 'react'
import './ScreenTransition.css'

type Props = {
  screenKey: string
  children: ReactNode
}

export function ScreenTransition({ screenKey, children }: Props) {
  return (
    <div key={screenKey} className="screen-transition">
      {children}
    </div>
  )
}