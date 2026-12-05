export function PartnerEmblem({ index }: { index: number }) {
  // Architectural fine-line studio emblems inspired by Animus Partnerships illustrations
  switch (index % 6) {
    case 0:
      // SBA Mühendislik — Industrial PLC Circuit & Gear Orbit
      return (
        <svg aria-hidden="true" viewBox="0 0 88 64" fill="none" className="w-20 h-14 opacity-70">
          <circle cx="44" cy="32" r="19" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" />
          <circle cx="44" cy="32" r="10" stroke="currentColor" strokeWidth="1.4" />
          <path d="M12 32H30M58 32H76M44 6V18M44 46V58" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="44" cy="32" r="2.5" fill="currentColor" />
        </svg>
      );
    case 1:
      // Nef Ajans — Editorial Compass & Vector Bezier Sweep
      return (
        <svg aria-hidden="true" viewBox="0 0 88 64" fill="none" className="w-20 h-14 opacity-70">
          <path d="M14 50C28 16 58 14 74 22" stroke="currentColor" strokeWidth="1.35" />
          <path d="M18 44L68 16" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
          <rect x="39" y="23" width="10" height="10" transform="rotate(18 44 28)" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="18" cy="44" r="2.5" fill="currentColor" />
          <circle cx="68" cy="16" r="2.5" fill="currentColor" />
        </svg>
      );
    case 2:
      // FlyRank — Orbital Trajectory & Starburst (NASA-sketch homage)
      return (
        <svg aria-hidden="true" viewBox="0 0 88 64" fill="none" className="w-20 h-14 opacity-75">
          <ellipse cx="44" cy="33" rx="28" ry="11" transform="rotate(-22 44 33)" stroke="currentColor" strokeWidth="1.25" />
          <path d="M22 49L67 14" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="44" cy="32" r="13" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
          <circle cx="58" cy="21" r="2.5" fill="currentColor" />
          <circle cx="29" cy="24" r="1.3" fill="currentColor" />
          <circle cx="55" cy="44" r="1.3" fill="currentColor" />
        </svg>
      );
    case 3:
      // Ditravo — Global Network Nodes & Signal Arcs
      return (
        <svg aria-hidden="true" viewBox="0 0 88 64" fill="none" className="w-20 h-14 opacity-70">
          <circle cx="44" cy="32" r="20" stroke="currentColor" strokeWidth="1.25" />
          <ellipse cx="44" cy="32" rx="9" ry="20" stroke="currentColor" strokeWidth="1.1" />
          <path d="M24 32H64M27 22H61M27 42H61" stroke="currentColor" strokeWidth="1" />
        </svg>
      );
    case 4:
      // Kinetic Energy + IoT — Harmonic Pulse Waveform
      return (
        <svg aria-hidden="true" viewBox="0 0 88 64" fill="none" className="w-20 h-14 opacity-70">
          <path
            d="M10 34H26L33 16L42 49L50 22L56 38L62 34H78"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="16" r="2.2" fill="currentColor" />
          <circle cx="50" cy="22" r="2.2" fill="currentColor" />
        </svg>
      );
    default:
      // Club Management + .NET — Relational Isometric Layers
      return (
        <svg aria-hidden="true" viewBox="0 0 88 64" fill="none" className="w-20 h-14 opacity-70">
          <path d="M44 12L70 24L44 36L18 24L44 12Z" stroke="currentColor" strokeWidth="1.3" />
          <path d="M18 33L44 45L70 33" stroke="currentColor" strokeWidth="1.2" />
          <path d="M18 42L44 54L70 42" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 3" />
        </svg>
      );
  }
}
