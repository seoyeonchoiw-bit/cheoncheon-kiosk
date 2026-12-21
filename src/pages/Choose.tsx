import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import { CAFE_MISSIONS, TRAIN_MISSIONS } from '../data/missions.ts'
import { loadRecords } from '../lib/records.ts'
import { CHALLENGE_SEC } from '../practice/PracticeShell.tsx'

/** 도전 모드가 열리는 혼자 해 보기 성공 횟수 */
const UNLOCK_SOLO_WINS = 2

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
  const [soloWins, setSoloWins] = useState<number | null>(null)

  useEffect(() => {
    let alive = true
    loadRecords().then(({ records }) => {
      if (alive) setSoloWins(records.filter((r) => r.kind === kind && r.mode === 'solo' && r.success).length)
    })
    return () => {
      alive = false
    }
  }, [kind])

  if (kind !== 'cafe' && kind !== 'train') return <Navigate to="/" replace />

  const isCafe = kind === 'cafe'
  const mission = missions[missionIdx % missions.length]

  function start(mode: 'guide' | 'solo' | 'challenge') {
    const q = new URLSearchParams({ mode, mission: mission.id, t: String(Date.now()) })
    if (isCafe) q.set('level', String(level))
    navigate(`/practice/${kind}?${q.toString()}`)
  }

  return (
    <Layout>
      <header className="page-head">
        <span className={`page-head__icon page-head__icon--${kind}`} aria-hidden="true">
          {isCafe ? '☕' : '🚆'}
        </span>
        <div>
          <p className="eyebrow">{isCafe ? '가상 카페 · 햇살다방' : '가상 역 · 한빛역'}</p>
          <h1 className="title">{isCafe ? '주문 연습' : '기차표 연습'}</h1>
        </div>
      </header>

      <div className="ticket-card">
        <span className="ticket-card__label">오늘의 미션</span>
        <p className="ticket-card__text">{mission.text}</p>
        {missions.length > 1 && (
          <button type="button" className="ticket-card__more" onClick={() => setMissionIdx(missionIdx + 1)}>
            ↻ 다른 미션 ({(missionIdx % missions.length) + 1}/{missions.length})
          </button>
        )}
      </div>

      {isCafe && (
        <section className="btn-stack" aria-label="메뉴 단계">
          <h2 className="eyebrow">메뉴 단계</h2>
          <div className="segmented" role="group">
            <button
              type="button"
              className={`segmented__item${level === 1 ? ' is-on' : ''}`}
              aria-pressed={level === 1}
              onClick={() => setLevel(1)}
            >
              <strong>1단계</strong>
              <span>메뉴 6개</span>
            </button>
            <button
              type="button"
              className={`segmented__item${level === 2 ? ' is-on' : ''}`}
              aria-pressed={level === 2}
              onClick={() => setLevel(2)}
            >
              <strong>2단계</strong>
              <span>메뉴 12개</span>
            </button>
          </div>
        </section>
      )}

      <section className="btn-stack" aria-label="연습 방법">
        <h2 className="eyebrow">어떻게 연습할까요?</h2>
        <ModeCard icon="👆" title="따라하기" sub="누를 곳을 반짝여서 알려 드려요" primary onClick={() => start('guide')} />
        <ModeCard icon="✋" title="혼자 해 보기" sub="막히면 힌트를 켜 드려요" onClick={() => start('solo')} />
        {soloWins !== null && soloWins >= UNLOCK_SOLO_WINS ? (
          <ModeCard
            icon="⏱"
            title="도전하기"
            sub={`${CHALLENGE_SEC[kind]}초 안에 · 뒤에 사람이 기다려요`}
            onClick={() => start('challenge')}
          />
        ) : soloWins === null ? null : (
          <ModeCard
            icon="🔒"
            title="도전하기"
            sub={`혼자 해 보기를 ${UNLOCK_SOLO_WINS}번 성공하면 열려요${soloWins ? ` (${soloWins}/${UNLOCK_SOLO_WINS})` : ''}`}
            disabled
          />
        )}
      </section>
    </Layout>
  )
}

type ModeCardProps = {
  icon: string
  title: string
  sub: string
  primary?: boolean
  disabled?: boolean
  onClick?: () => void
}

function ModeCard({ icon, title, sub, primary, disabled, onClick }: ModeCardProps) {
  return (
    <button
      type="button"
      className={`action${primary ? ' action--primary' : ''}`}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="action__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="action__text">
        <span className="action__title">{title}</span>
        <span className="action__sub">{sub}</span>
      </span>
      {!disabled && (
        <span className="action__arrow" aria-hidden="true">
          ›
        </span>
      )}
    </button>
  )
}
