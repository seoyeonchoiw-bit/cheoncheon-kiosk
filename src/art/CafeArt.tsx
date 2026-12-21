import type { JSX } from 'react'

// 직접 그린 가상 카페 「햇살다방」 메뉴·캐릭터 그림 (SVG).
// 실제 가게·브랜드의 제품 사진이나 로고를 본뜨지 않았습니다.

type ArtProps = { className?: string }

type Drink = {
  liquid: string
  /** 위쪽 거품 색 (없으면 거품 없음) */
  foam?: string
  /** 거품 위 무늬 */
  topping?: 'heart' | 'cocoa' | 'yuja' | 'berry' | 'vanilla' | 'leaf'
  /** 아래쪽 층 색 (딸기라떼처럼 두 층) */
  bottom?: string
  /** 머그잔 띠 색 (메뉴마다 달라서 구분이 쉬움) */
  band: string
}

const DRINKS: Record<string, Drink> = {
  americano: { liquid: '#3b1f10', band: '#5a2f17' },
  latte: { liquid: '#b07a4a', foam: '#f3e3cc', topping: 'heart', band: '#c98a4b' },
  vanilla: { liquid: '#c89462', foam: '#fbf0d9', topping: 'vanilla', band: '#f0cf6a' },
  cappuccino: { liquid: '#8e5a33', foam: '#f6ead8', topping: 'cocoa', band: '#2f7d84' },
  yuja: { liquid: '#f2b134', topping: 'yuja', band: '#f2a516' },
  strawberry: { liquid: '#fdf3ee', bottom: '#ee6f86', topping: 'berry', band: '#ee6f86' },
  greentea: { liquid: '#7fae4f', foam: '#e6f1d4', topping: 'leaf', band: '#5f9a3a' },
}

/** 따뜻한 음료: 받침 위 머그잔 + 김 */
export function HotCup({ id, className = 'art' }: ArtProps & { id: string }) {
  const d = DRINKS[id] ?? DRINKS.americano
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <path d="M48 20q-6-7 0-14M60 18q-6-7 0-14M72 20q-6-7 0-14" stroke="#c9b8a6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="60" cy="88" rx="44" ry="8" fill="#e9e1d6" />
      <ellipse cx="60" cy="86" rx="36" ry="5" fill="#f7f2ea" />
      <path d="M86 44q16 0 16 13t-16 13" stroke="#ffffff" strokeWidth="8" fill="none" />
      <path d="M86 44q16 0 16 13t-16 13" stroke="#d9cfc2" strokeWidth="2" fill="none" />
      <path d="M28 32h60l-6 48a6 6 0 0 1-6 5H40a6 6 0 0 1-6-5z" fill="#ffffff" stroke="#d9cfc2" strokeWidth="2" />
      <path d="M30.4 48h55.2l-1.4 12H31.8z" fill={d.band} />
      <circle cx="58" cy="54" r="3" fill="#ffffff" opacity="0.9" />
      <ellipse cx="58" cy="32" rx="30" ry="7" fill={d.foam ?? d.liquid} stroke="#d9cfc2" strokeWidth="2" />
      {d.foam && <ellipse cx="58" cy="32" rx="22" ry="4.5" fill={d.liquid} opacity="0.35" />}
      <Topping kind={d.topping} cx={58} cy={32} />
    </svg>
  )
}

/** 차가운 음료: 얼음 든 투명 컵 + 빨대 */
export function IcedCup({ id, className = 'art' }: ArtProps & { id: string }) {
  const d = DRINKS[id] ?? DRINKS.americano
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <ellipse cx="60" cy="95" rx="26" ry="4" fill="#000" opacity="0.1" />
      <rect x="64" y="2" width="7" height="40" rx="3" fill="#2f8a57" transform="rotate(10 67 22)" />
      <path d="M36 22h48l-6 68a4 4 0 0 1-4 4H46a4 4 0 0 1-4-4z" fill="#eef6fb" stroke="#bcd3e0" strokeWidth="2" />
      <path
        d={d.bottom ? 'M38.6 34h42.8l-2.5 28H41.1z' : 'M38.6 34h42.8l-4.6 54a3 3 0 0 1-3 3H46.2a3 3 0 0 1-3-3z'}
        fill={d.liquid}
      />
      {d.bottom && <path d="M41.1 62h37.8l-2.1 26a3 3 0 0 1-3 3H46.2a3 3 0 0 1-3-3z" fill={d.bottom} />}
      {d.foam && <rect x="38.6" y="30" width="42.8" height="8" rx="3" fill={d.foam} />}
      {[
        [46, 40],
        [62, 46],
        [52, 58],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="12" height="12" rx="3" fill="#ffffff" opacity="0.55" transform={`rotate(12 ${x + 6} ${y + 6})`} />
      ))}
      <path d="M41 26l-1 12" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      {d.topping === 'yuja' && <circle cx="74" cy="28" r="7" fill="#f6d34a" stroke="#e3a514" strokeWidth="2" />}
      {d.topping === 'berry' && <Berry cx={74} cy={26} />}
    </svg>
  )
}

function Berry({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g>
      <path d={`M${cx - 7} ${cy - 2}q7-6 14 0q0 10-7 14q-7-4-7-14z`} fill="#e2384f" />
      <path d={`M${cx - 4} ${cy - 3}l4-4 4 4`} stroke="#4f9a3a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx={cx - 2} cy={cy + 3} r="0.9" fill="#ffe08a" />
      <circle cx={cx + 2} cy={cy + 6} r="0.9" fill="#ffe08a" />
    </g>
  )
}

function Topping({ kind, cx, cy }: { kind?: Drink['topping']; cx: number; cy: number }) {
  if (kind === 'heart')
    return <path d={`M${cx} ${cy + 3}l-6-5a3.5 3.5 0 0 1 6-3 3.5 3.5 0 0 1 6 3z`} fill="#b07a4a" opacity="0.85" />
  if (kind === 'cocoa')
    return (
      <g fill="#6b3a1c">
        {[-10, -4, 3, 9, -6, 6].map((dx, i) => (
          <circle key={i} cx={cx + dx} cy={cy + (i % 2 ? 1.5 : -1.5)} r="1.3" />
        ))}
      </g>
    )
  if (kind === 'vanilla') return <path d={`M${cx - 8} ${cy}q8-5 16 0`} stroke="#e9b860" strokeWidth="2.5" fill="none" strokeLinecap="round" />
  if (kind === 'leaf') return <path d={`M${cx - 6} ${cy + 1}q6-8 12 0q-6 4-12 0z`} fill="#4f8a2b" />
  if (kind === 'yuja')
    return (
      <g>
        <circle cx={cx} cy={cy} r="6" fill="#f8dc5a" stroke="#e3a514" strokeWidth="1.5" />
        <path d={`M${cx - 4} ${cy}h8M${cx} ${cy - 4}v8`} stroke="#e3a514" strokeWidth="1" />
      </g>
    )
  return null
}

export function Muffin({ className = 'art' }: ArtProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <ellipse cx="60" cy="92" rx="30" ry="4" fill="#000" opacity="0.1" />
      <path d="M34 54h52l-7 36H41z" fill="#e45b6b" />
      {[42, 50, 58, 66, 74].map((x) => (
        <path key={x} d={`M${x} 56l1 32`} stroke="#c8404f" strokeWidth="2" />
      ))}
      <path d="M28 56c-4-26 18-40 32-40s36 14 32 40z" fill="#5b3220" />
      <path d="M40 34q10-10 26-8" stroke="#7a4a30" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[
        [44, 44],
        [58, 36],
        [72, 46],
        [52, 50],
        [66, 28],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="5" height="4" rx="1.5" fill="#2e170c" />
      ))}
    </svg>
  )
}

export function Cheesecake({ className = 'art' }: ArtProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <ellipse cx="60" cy="86" rx="46" ry="8" fill="#e9e1d6" />
      <path d="M20 70l70-34 14 22v20H20z" fill="#fbe3a2" />
      <path d="M20 70h84v10H20z" fill="#c98a43" />
      <path d="M20 70l70-34 14 22z" fill="#fff1c6" />
      <path d="M90 36l14 22" stroke="#e2b85c" strokeWidth="2" />
      <Berry cx={84} cy={38} />
    </svg>
  )
}

export function Cookie({ className = 'art' }: ArtProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <ellipse cx="60" cy="88" rx="40" ry="6" fill="#000" opacity="0.08" />
      <circle cx="46" cy="56" r="24" fill="#e2a95b" />
      <circle cx="46" cy="56" r="17" fill="none" stroke="#c98a3d" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="78" cy="62" r="22" fill="#d99a4a" />
      <path d="M68 52l20 20M88 52l-20 20" stroke="#b9792f" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function RedBeanBread({ className = 'art' }: ArtProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <ellipse cx="60" cy="88" rx="40" ry="6" fill="#000" opacity="0.08" />
      <ellipse cx="60" cy="60" rx="38" ry="26" fill="#b8692c" />
      <ellipse cx="60" cy="52" rx="32" ry="16" fill="#d0843d" />
      <path d="M38 46q8-8 22-8" stroke="#e7a764" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[
        [54, 48],
        [62, 52],
        [58, 56],
        [66, 46],
      ].map(([x, y]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="1.8" ry="1.2" fill="#2e170c" />
      ))}
    </svg>
  )
}

export function Sikhye({ className = 'art' }: ArtProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <ellipse cx="60" cy="88" rx="40" ry="6" fill="#000" opacity="0.08" />
      <path d="M22 44h76q-2 40-38 40T22 44z" fill="#ffffff" stroke="#d9cfc2" strokeWidth="2" />
      <path d="M30 60h60" stroke="#2f6aa8" strokeWidth="4" />
      <ellipse cx="60" cy="44" rx="38" ry="9" fill="#f5ead2" stroke="#d9cfc2" strokeWidth="2" />
      {[
        [46, 43],
        [54, 46],
        [62, 42],
        [70, 45],
        [58, 44],
      ].map(([x, y]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2.6" ry="1.4" fill="#ffffff" />
      ))}
      <ellipse cx="66" cy="42" rx="2" ry="1.2" fill="#e8c27a" />
    </svg>
  )
}

const FOOD_ART: Record<string, (p: ArtProps) => JSX.Element> = {
  muffin: Muffin,
  cheesecake: Cheesecake,
  cookie: Cookie,
  redbean: RedBeanBread,
  sikhye: Sikhye,
}

/** 메뉴 id로 그림 고르기. temp를 주면 따뜻한/차가운 모습으로 */
export function MenuArt({ id, temp, className = 'art' }: ArtProps & { id: string; temp?: 'hot' | 'iced' }) {
  const Food = FOOD_ART[id]
  if (Food) return <Food className={className} />
  const iced = temp ? temp === 'iced' : id === 'strawberry'
  return iced ? <IcedCup id={id} className={className} /> : <HotCup id={id} className={className} />
}

/** 가상 가게 「햇살다방」 로고 (해 + 찻잔) */
export function SunLogo({ className = 'logo-sun' }: ArtProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r) => (
        <rect key={r} x="18.5" y="1" width="3" height="7" rx="1.5" fill="#f6c431" transform={`rotate(${r} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="10" fill="#f6c431" />
      <path d="M13 19h12l-1.5 7a2 2 0 0 1-2 1.5h-5a2 2 0 0 1-2-1.5z" fill="#ffffff" />
      <path d="M25 20.5q3 0 3 2.5t-3 2.5" stroke="#ffffff" strokeWidth="1.6" fill="none" />
    </svg>
  )
}

/** 도우미 거북이 「천천이」 */
export function MascotArt({ className = 'mascot' }: ArtProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="30" cy="58" rx="22" ry="3.5" fill="#000" opacity="0.1" />
      <ellipse cx="14" cy="50" rx="6" ry="4" fill="#7cc576" />
      <ellipse cx="42" cy="52" rx="6" ry="4" fill="#7cc576" />
      <ellipse cx="28" cy="42" rx="20" ry="14" fill="#2f8a57" />
      <path d="M16 42l6-8h12l6 8-6 8H22z" fill="#47a66d" />
      <path d="M22 34l-4-6M34 34l4-6M40 42h6M16 42h-6M22 50l-3 4M34 50l3 4" stroke="#256f46" strokeWidth="2" />
      <circle cx="49" cy="26" r="12" fill="#8fd387" />
      <circle cx="45" cy="24" r="2.5" fill="#1d1d1f" />
      <circle cx="53.5" cy="24" r="2.5" fill="#1d1d1f" />
      <circle cx="45.8" cy="23.2" r="0.8" fill="#ffffff" />
      <circle cx="54.3" cy="23.2" r="0.8" fill="#ffffff" />
      <path d="M45 30q4.3 3 8.6 0" stroke="#1d1d1f" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="42" cy="29" r="2" fill="#f7a8a8" opacity="0.85" />
      <circle cx="57" cy="29" r="2" fill="#f7a8a8" opacity="0.85" />
    </svg>
  )
}
