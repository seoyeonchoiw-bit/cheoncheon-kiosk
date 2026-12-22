import { useState } from 'react'
import type { ReactNode } from 'react'
import { applyBigText, isBigText } from '../lib/bigText.ts'
import { Link, useNavigate } from 'react-router-dom'
import { MascotArt } from '../art/CafeArt.tsx'

type LayoutProps = {
  children: ReactNode
  /** 연습 화면에서는 "연습 그만하기", 그 밖에는 "처음으로" */
  homeLabel?: string
  /** 오른쪽 위 버튼을 누를 때 할 일. 없으면 첫 화면으로 */
  onHome?: () => void
  /** 첫 화면에서는 오른쪽 위 버튼을 숨김 */
  hideHome?: boolean
  /** 연습 화면: 키오스크를 화면 가득 크게 */
  immersive?: boolean
}

export const NOTICE_TEXT =
  '학생 해커톤 콘셉트 작품이며, 실제 키오스크나 특정 회사의 서비스가 아닙니다'

export default function Layout({ children, homeLabel = '처음으로', onHome, hideHome, immersive }: LayoutProps) {
  const navigate = useNavigate()
  const [big, setBig] = useState(isBigText)

  return (
    <div className={`app${immersive ? ' app--immersive' : ''}`}>
      <header className="topbar">
        <Link to="/" className="topbar__name" aria-label="천천히 키오스크 첫 화면으로">
          <span className="logo-mark" aria-hidden="true">
            <MascotArt className="logo-mark__img" />
          </span>
          <span className="topbar__label">천천히 키오스크</span>
        </Link>
        <div className="topbar__right">
        <button
          type="button"
          className="topbar__home"
          aria-pressed={big}
          onClick={() => {
            applyBigText(!big)
            setBig(!big)
          }}
        >
          {big ? '글씨 작게' : '글씨 크게'}
        </button>
        {!hideHome && (
          <button type="button" className="topbar__home" onClick={onHome ?? (() => navigate('/'))}>
            {homeLabel}
          </button>
        )}
        </div>
      </header>
      <main className="content">{children}</main>
      <footer className="notice">{NOTICE_TEXT}</footer>
    </div>
  )
}
