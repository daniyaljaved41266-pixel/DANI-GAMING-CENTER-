import { ArtworkVariant } from '../types/gaming';

interface SteelbookArtworkProps {
  variant: ArtworkVariant;
  title: string;
}

export function SteelbookArtwork({ variant, title }: SteelbookArtworkProps) {
  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#0D0D11]"
      aria-label={`${title} artwork`}
    >
      {variant === 'iron-striker' && (
        <svg viewBox="0 0 640 480" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="isGlow" cx="62%" cy="42%" r="55%">
              <stop offset="0%" stopColor="#E50914" stopOpacity="0.48" />
              <stop offset="48%" stopColor="#5C0509" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#09090C" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="isSlash" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#99060E" stopOpacity="0" />
              <stop offset="50%" stopColor="#FF2432" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="#09090C" />
          <rect width="640" height="480" fill="url(#isGlow)" />
          <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v-${i}`} x1={i * 58} y1="0" x2={i * 58 - 90} y2="480" />
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={i * 60} x2="640" y2={i * 60} />
            ))}
          </g>
          <polygon points="120,480 280,140 370,140 240,480" fill="#17171D" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <polygon points="270,480 410,90 465,90 360,480" fill="#111116" stroke="rgba(229,9,20,0.45)" strokeWidth="1.5" />
          <path d="M90 390 L570 86 L584 96 L112 406 Z" fill="url(#isSlash)" />
          <path d="M165 425 L540 165" stroke="#FF2A3B" strokeWidth="2" strokeOpacity="0.65" />
          <circle cx="445" cy="175" r="78" fill="none" stroke="rgba(229,9,20,0.35)" strokeWidth="2" strokeDasharray="18 10" />
          <circle cx="445" cy="175" r="46" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
        </svg>
      )}

      {variant === 'ember-hollow' && (
        <svg viewBox="0 0 640 480" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="ehGlow" cx="50%" cy="62%" r="60%">
              <stop offset="0%" stopColor="#E50914" stopOpacity="0.52" />
              <stop offset="50%" stopColor="#3B090C" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#08080A" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="ehGem" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF5964" />
              <stop offset="55%" stopColor="#E50914" />
              <stop offset="100%" stopColor="#580408" />
            </linearGradient>
          </defs>
          <rect width="640" height="480" fill="#08080A" />
          <rect width="640" height="480" fill="url(#ehGlow)" />
          <g fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.2">
            {[45, 85, 130, 178, 228, 282].map((r, i) => (
              <ellipse key={i} cx="320" cy="270" rx={r * 1.3} ry={r * 0.62} strokeOpacity={0.22 - i * 0.025} />
            ))}
          </g>
          <polygon points="0,480 0,250 130,190 230,310 175,480" fill="#131317" stroke="rgba(255,255,255,0.08)" />
          <polygon points="640,480 640,210 510,165 420,305 495,480" fill="#111115" stroke="rgba(255,255,255,0.08)" />
          <polygon points="320,108 378,220 320,318 262,220" fill="url(#ehGem)" stroke="#FF7A82" strokeWidth="1.2" />
          <polygon points="320,108 378,220 320,220" fill="rgba(255,255,255,0.16)" />
          <polygon points="320,318 262,220 320,220" fill="rgba(0,0,0,0.34)" />
          <path d="M238 380 L402 380 M268 410 L372 410" stroke="rgba(229,9,20,0.5)" strokeWidth="2" />
        </svg>
      )}

      {variant === 'hollow-signal' && (
        <svg viewBox="0 0 640 480" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="hsCone" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#E50914" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#260609" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#070709" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="640" height="480" fill="#070709" />
          <rect width="640" height="480" fill="url(#hsCone)" />
          <g fill="none" stroke="rgba(229,9,20,0.32)">
            {[55, 95, 138, 185, 238, 295].map((r, i) => (
              <circle key={i} cx="320" cy="240" r={r} strokeWidth={i === 1 ? 2 : 1} strokeOpacity={0.55 - i * 0.08} />
            ))}
          </g>
          <path
            d="M0 240 L110 240 L145 215 L172 268 L205 162 L235 318 L270 112 L305 352 L340 130 L372 308 L404 180 L438 282 L470 220 L505 240 L640 240"
            fill="none"
            stroke="#FF2432"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M0 240 L130 240 L168 258 L208 205 L254 278 L312 188 L368 274 L424 218 L480 240 L640 240"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />
          <rect x="28" y="34" width="584" height="412" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        </svg>
      )}

      {variant === 'night-circuit' && (
        <svg viewBox="0 0 640 480" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ncRoad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#09090C" />
              <stop offset="100%" stopColor="#1C1C23" />
            </linearGradient>
            <radialGradient id="ncHorizon" cx="50%" cy="38%" r="50%">
              <stop offset="0%" stopColor="#E50914" stopOpacity="0.58" />
              <stop offset="65%" stopColor="#260508" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#09090C" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="640" height="480" fill="url(#ncRoad)" />
          <rect width="640" height="480" fill="url(#ncHorizon)" />
          <polygon points="320,175 62,480 578,480" fill="#101014" stroke="rgba(229,9,20,0.45)" strokeWidth="2" />
          <line x1="320" y1="175" x2="188" y2="480" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" strokeDasharray="16 14" />
          <line x1="320" y1="175" x2="320" y2="480" stroke="#E50914" strokeWidth="2.5" strokeDasharray="24 18" />
          <line x1="320" y1="175" x2="452" y2="480" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" strokeDasharray="16 14" />
          <path d="M90 175 L550 175" stroke="rgba(229,9,20,0.75)" strokeWidth="2" />
          <path d="M180 480 C255 375, 295 270, 316 180" fill="none" stroke="#FF2432" strokeWidth="5" strokeOpacity="0.7" />
          <path d="M460 480 C385 375, 345 270, 324 180" fill="none" stroke="#FF2432" strokeWidth="3" strokeOpacity="0.45" />
          <circle cx="320" cy="175" r="22" fill="#FF2432" fillOpacity="0.22" />
          <circle cx="320" cy="175" r="8" fill="#FF4B56" />
        </svg>
      )}

      {variant === 'zero-corridor' && (
        <svg viewBox="0 0 640 480" className="h-full w-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="zcGlow" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#E50914" stopOpacity="0.38" />
              <stop offset="60%" stopColor="#1A0507" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#08080A" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="640" height="480" fill="#08080A" />
          <rect width="640" height="480" fill="url(#zcGlow)" />
          <g fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1.2">
            <rect x="60" y="40" width="520" height="400" />
            <rect x="130" y="94" width="380" height="292" />
            <rect x="195" y="144" width="250" height="192" stroke="rgba(229,9,20,0.42)" />
            <rect x="255" y="190" width="130" height="100" stroke="rgba(229,9,20,0.65)" />
            <line x1="60" y1="40" x2="255" y2="190" />
            <line x1="580" y1="40" x2="385" y2="190" />
            <line x1="60" y1="440" x2="255" y2="290" />
            <line x1="580" y1="440" x2="385" y2="290" />
          </g>
          <g stroke="#FF2432" strokeWidth="2">
            <circle cx="320" cy="240" r="64" fill="none" strokeOpacity="0.8" />
            <circle cx="320" cy="240" r="24" fill="none" strokeOpacity="0.5" />
            <line x1="320" y1="145" x2="320" y2="205" />
            <line x1="320" y1="275" x2="320" y2="335" />
            <line x1="225" y1="240" x2="285" y2="240" />
            <line x1="355" y1="240" x2="415" y2="240" />
          </g>
          <circle cx="320" cy="240" r="4.5" fill="#FFFFFF" />
        </svg>
      )}

      {/* Subtle studio steelbook bottom gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080A]/80 via-transparent to-[#08080A]/20" />
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between">
        <span className="font-display text-lg font-bold tracking-[0.06em] uppercase text-white/85">
          {title}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#FF3B47]">
          Edition
        </span>
      </div>
    </div>
  );
}
