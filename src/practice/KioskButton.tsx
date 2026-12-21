import type { ReactNode } from 'react'
import type { ScreenCtx } from './types.ts'

type Props = {
  id: string
  ctx: ScreenCtx
  className?: string
  children: ReactNode
  label?: string
}

// 키오스크 화면 속 버튼. 지금 눌러야 할 버튼이면 노란 테두리로 빛나고,
// 같은 화면에서 여러 번 막히면 손가락 그림이 가리킵니다.
export default function KioskButton({ id, ctx, className = '', children, label }: Props) {
  const b = ctx.button(id)
  return (
    <button
      type="button"
      className={`k-btn ${className}${b.highlight ? ' is-target' : ''}`}
      onClick={b.onClick}
      aria-label={label}
    >
      {children}
      {b.pointer && (
        <span className="k-pointer" aria-hidden="true">
          👆
        </span>
      )}
    </button>
  )
}
