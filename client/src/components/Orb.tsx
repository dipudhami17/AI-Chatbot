export function Orb({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <div className="animate-float">
        <svg
          viewBox="0 0 200 200"
          className="w-48 h-48 md:w-64 md:h-64 lg:w-80 lg:h-80"
        >
          <defs>
            <radialGradient id="orbGradient" cx="40%" cy="40%" r="60%" fx="30%" fy="30%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
              <stop offset="30%" stopColor="rgba(180,200,220,0.7)" />
              <stop offset="60%" stopColor="rgba(140,170,195,0.6)" />
              <stop offset="100%" stopColor="rgba(100,140,170,0.4)" />
            </radialGradient>
            <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" />
            </filter>
            <filter id="innerGlow">
              <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          
          <ellipse
            cx="100"
            cy="100"
            rx="70"
            ry="65"
            fill="url(#orbGradient)"
            filter="url(#innerGlow)"
            className="animate-subtle-pulse"
          />
          
          <ellipse
            cx="85"
            cy="85"
            rx="15"
            ry="12"
            fill="rgba(255,255,255,0.8)"
            filter="url(#blur)"
          />
          
          <ellipse
            cx="100"
            cy="100"
            rx="25"
            ry="22"
            fill="rgba(255,255,255,0.4)"
            filter="url(#blur)"
          />
        </svg>
      </div>
    </div>
  );
}
