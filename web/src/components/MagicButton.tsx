import type { ButtonHTMLAttributes } from 'react'
import './MagicButton.css'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'tile'
  autoFocusTarget?: boolean
}

export function MagicButton({
  variant = 'primary',
  className = '',
  autoFocusTarget,
  children,
  ...rest
}: Props) {
  return (
    <button
      type="button"
      className={`magic-btn magic-btn--${variant} ${className}`.trim()}
      data-autofocus={autoFocusTarget ? 'true' : undefined}
      {...rest}
    >
      <span className="magic-btn-shine" aria-hidden="true" />
      {children}
    </button>
  )
}