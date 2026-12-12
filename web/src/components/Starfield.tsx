import './Starfield.css'

export function Starfield() {
  return (
    <div className="starfield" aria-hidden="true">
      <div className="aurora" />
      {Array.from({ length: 48 }).map((_, i) => (
        <span
          key={i}
          className="star"
          style={{
            left: `${(i * 17.3) % 100}%`,
            top: `${(i * 23.7) % 85}%`,
            animationDelay: `${(i % 12) * 0.35}s`,
            opacity: 0.35 + (i % 5) * 0.12,
          }}
        />
      ))}
    </div>
  )
}