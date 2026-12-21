import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'

type LayoutProps = {
  children: ReactNode
  /** 연습 화면에서는 "연습 그만하기", 그 밖에는 "처음으로" */
  homeLabel?: string
  /** 오른쪽 위 버튼을 누를 때 할 일. 없으면 첫 화면으로 */
  onHome?: () => void
  /** 첫 화면에서는 오른쪽 위 버튼을 숨김 */
  hideHome?: boolean
}

export const NOTICE_TEXT =
  '학생 해커톤 콘셉트 작품이며, 실제 키오스크나 특정 회사의 서비스가 아닙니다'

export default function Layout({ children, homeLabel = '처음으로', onHome, hideHome }: LayoutProps) {
  const navigate = useNavigate()

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="topbar__name">
          천천히 키오스크
        </Link>
        {!hideHome && (
          <button type="button" className="topbar__home" onClick={onHome ?? (() => navigate('/'))}>
            {homeLabel}
          </button>
        )}
      </header>
      <main className="content">{children}</main>
      <footer className="notice">{NOTICE_TEXT}</footer>
    </div>
  )
}
