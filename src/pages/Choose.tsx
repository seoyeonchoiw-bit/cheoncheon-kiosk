import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout.tsx'

// 화면 2. 연습 고르기 (docs/PRD.md 6장)
// 3단계에서 미션 데이터를 연결합니다. 지금은 뼈대만.
export default function Choose() {
  const { kind } = useParams()
  const navigate = useNavigate()
  const [level, setLevel] = useState<1 | 2>(1)

  if (kind !== 'cafe' && kind !== 'train') return <Navigate to="/" replace />

  const isCafe = kind === 'cafe'
  const mission = isCafe
    ? '따뜻한 카페라떼 1잔을 포장으로 주문해 보세요'
    : '내일 오전, 바다역 가는 표를 어르신 1명으로 사 보세요'

  function start(mode: 'guide' | 'solo') {
    const query = isCafe ? `?mode=${mode}&level=${level}` : `?mode=${mode}`
    navigate(`/practice/${kind}${query}`)
  }

  return (
    <Layout>
      <h1 className="title">{isCafe ? '☕ 햇살다방 주문 연습' : '🚆 한빛역 기차표 연습'}</h1>

      <div className="card card--mission">
        <span className="card__label">오늘의 미션</span>
        {mission}
      </div>

      {isCafe && (
        <section className="btn-stack" aria-label="메뉴 단계">
          <h2 className="section-title">메뉴 단계</h2>
          <div className="btn-grid">
            <button
              type="button"
              className={`btn btn--sub${level === 1 ? ' btn--go' : ''}`}
              aria-pressed={level === 1}
              onClick={() => setLevel(1)}
            >
              1단계 메뉴 6개
            </button>
            <button
              type="button"
              className={`btn btn--sub${level === 2 ? ' btn--go' : ''}`}
              aria-pressed={level === 2}
              onClick={() => setLevel(2)}
            >
              2단계 메뉴 12개
            </button>
          </div>
        </section>
      )}

      <section className="btn-stack" aria-label="연습 방법">
        <h2 className="section-title">어떻게 연습할까요?</h2>
        <button type="button" className="btn btn--big btn--go" onClick={() => start('guide')}>
          👆 따라하기 — 누를 곳을 알려 드려요
        </button>
        <button type="button" className="btn" onClick={() => start('solo')}>
          ✋ 혼자 해 보기 — 막히면 힌트를 드려요
        </button>
      </section>
    </Layout>
  )
}
