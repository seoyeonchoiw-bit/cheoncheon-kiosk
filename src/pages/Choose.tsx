import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import { CAFE_MISSIONS, TRAIN_MISSIONS } from '../data/missions.ts'

// 화면 2. 연습 고르기 (docs/PRD.md 6장)
export default function Choose() {
  const { kind } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [level, setLevel] = useState<1 | 2>(1)

  const missions = kind === 'train' ? TRAIN_MISSIONS : CAFE_MISSIONS
  const startIdx = Math.max(
    0,
    missions.findIndex((m) => m.id === params.get('mission')),
  )
  const [missionIdx, setMissionIdx] = useState(startIdx)

  if (kind !== 'cafe' && kind !== 'train') return <Navigate to="/" replace />

  const isCafe = kind === 'cafe'
  const mission = missions[missionIdx % missions.length]

  function start(mode: 'guide' | 'solo') {
    const q = new URLSearchParams({ mode, mission: mission.id, t: String(Date.now()) })
    if (isCafe) q.set('level', String(level))
    navigate(`/practice/${kind}?${q.toString()}`)
  }

  return (
    <Layout>
      <h1 className="title">{isCafe ? '☕ 햇살다방 주문 연습' : '🚆 한빛역 기차표 연습'}</h1>

      <div className="card card--mission">
        <span className="card__label">오늘의 미션</span>
        {mission.text}
      </div>
      {missions.length > 1 && (
        <button type="button" className="link-btn" onClick={() => setMissionIdx(missionIdx + 1)}>
          다른 미션 보기 ({(missionIdx % missions.length) + 1}/{missions.length})
        </button>
      )}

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
