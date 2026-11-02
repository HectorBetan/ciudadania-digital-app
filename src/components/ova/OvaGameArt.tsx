import { OvaImage } from "./OvaImage";

/** Small UI symbols, kept separate from the approved illustrated world. */
export function OvaGameIcon({ name, className = "" }: { name: "lock" | "check" | "key" | "portal" | "spark" | "compass" | "heart"; className?: string }) {
  return <svg className={`game-icon ${className}`} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === "lock" ? <><rect x="7" y="14" width="18" height="14" rx="4" /><path d="M11 14V9a5 5 0 0 1 10 0v5M16 20v3" /></> :
      name === "check" ? <><circle cx="16" cy="16" r="12" /><path d="m10 16 4 4 8-9" /></> :
      name === "key" ? <><circle cx="10" cy="11" r="6" /><path d="m14 16 12 12m-6-6 4-4m-1 7 4-4" /><circle cx="9" cy="10" r="1" fill="currentColor" /></> :
      name === "portal" ? <><path d="M6 28V13a10 10 0 0 1 20 0v15M3 28h26M10 25V13a6 6 0 0 1 12 0v12" /><path d="m14 17 3-3 3 3m-3-3v9" /></> :
      name === "spark" ? <><path d="m16 3 3.5 9.5L29 16l-9.5 3.5L16 29l-3.5-9.5L3 16l9.5-3.5Z" /><path d="m25 3 1 3 3 1M3 25l3 1 1 3" /></> :
      name === "heart" ? <path d="M16 27 5 16C-2 8 8-1 16 8 24-1 34 8 27 16Z" /> :
      <><circle cx="16" cy="16" r="12" /><path d="m21 9-3 9-9 5 5-10Z" /><circle cx="16" cy="16" r="1" /></>}
  </svg>;
}

export const lanternSprite = "/ova/assets/v12/farol-conecta-v12-2.webp";
export function OvaLantern({ className = "", alt = "", size = 64 }: { className?: string; alt?: string; size?: number }) {
  return <OvaImage src={lanternSprite} srcSet="/ova/assets/v12/farol-conecta-v12-2-64.webp 64w, /ova/assets/v12/farol-conecta-v12-2-128.webp 128w, /ova/assets/v12/farol-conecta-v12-2.webp 256w" sizes={`${size}px`} width={256} height={256} eager alt={alt} className={className} />;
}

export function OvaSignalDial({ rotation, target }: { rotation: number; target: number }) {
  return <svg className="signal-dial" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="46" fill="#12384d" stroke="#cba862" strokeWidth="3" />
    <circle cx="50" cy="50" r="37" fill="#1e5064" stroke="#81b9bd" />
    {[0, 90, 180, 270].map(angle => <path key={angle} d="M50 9v9" transform={`rotate(${angle} 50 50)`} stroke="#e9d39b" strokeWidth="3" />)}
    <path d="m43 12 7-7 7 7" transform={`rotate(${target * 90} 50 50)`} fill="none" stroke="#ffe1a0" strokeWidth="3" />
    <g className="dial-needle" style={{ transform: `rotate(${rotation * 90}deg)` }}><path d="M50 23 63 58 50 53 37 58Z" fill="#79eceb" stroke="#e8fff9" strokeWidth="2" /><path d="M50 53v21" stroke="#e7be70" strokeWidth="4" /></g>
    <circle cx="50" cy="50" r="5" fill="#fff2ce" stroke="#aa7f35" strokeWidth="2" />
  </svg>;
}
