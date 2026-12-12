import type { ReactNode, RefObject } from 'react'
import './GoldCard.css'

type Props = {
  children: ReactNode
  innerRef?: RefObject<HTMLElement | null>
  className?: string
}

export function GoldCard({ children, innerRef, className = '' }: Props) {
  return (
    <section
      ref={innerRef as RefObject<HTMLElement>}
      className={`gold-card ${className}`.trim()}
    >
      <div className="ribbon ribbon-left" aria-hidden="true" />
      <div className="ribbon ribbon-right" aria-hidden="true" />
      <div className="gold-card-inner">{children}</div>
    </section>
  )
}