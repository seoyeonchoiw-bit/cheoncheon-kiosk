import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { MascotArt } from '../art/CafeArt.tsx'
import Layout from '../components/Layout.tsx'
import { STATS } from '../data/stats.ts'
import { callName, getNickname, NICKNAME_MAX, saveNickname } from '../lib/nickname.ts'
import { syncNickname, syncPending } from '../lib/records.ts'

// 화면 1. 시작 (docs/PRD.md 6장)
export default function Home() {
  const navigate = useNavigate()
  const [nickname, setNickname] = useState<string | null>(() => getNickname())
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const tooLong = draft.trim().length > NICKNAME_MAX

  // 첫 화면이 뜨면 손님 번호를 미리 받아 두고, 못 보낸 기록이 있으면 다시 보냄
  useEffect(() => {
    if (getNickname() !== null) void syncPending()
  }, [])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (tooLong) return
    setNickname(saveNickname(draft))
    setEditing(false)
    void syncNickname()
  }

  const askName = nickname === null || editing

  return (
    <Layout hideHome>
      <section className="hero">
        <div className="hero__badge" aria-hidden="true">
          <MascotArt className="hero__mascot" />
        </div>
        <h1 className="hero__title">천천히 키오스크</h1>
        <p className="hero__sub">뒤에 아무도 없어요. 천천히 연습해 보세요.</p>
      </section>

      {askName ? (
        <form className="panel field" onSubmit={handleSubmit}>
          <label className="field__label" htmlFor="nickname">
            부르기 편한 이름을 적어 주세요
          </label>
          <input
            id="nickname"
            className="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="예: 봄날할머니"
            autoComplete="off"
          />
          <span className="field__help">실제 이름은 적지 않아도 돼요. 비워 두면 "손님"으로 시작해요.</span>
          {tooLong && <span className="field__msg">조금 짧게 적어 주세요. 10글자까지 괜찮아요.</span>}
          <button type="submit" className="btn btn--go">
            시작하기
          </button>
        </form>
      ) : (
        <>
          <div className="greet">
            <p className="greet__text">
              <strong>{callName(nickname)}</strong>, 반가워요!
            </p>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setDraft(nickname ?? '')
                setEditing(true)
              }}
            >
              이름 바꾸기
            </button>
          </div>

          <div className="btn-stack">
            <ActionCard
              icon="☕"
              tone="cafe"
              title="카페에서 주문해 보기"
              sub="햇살다방 · 메뉴부터 결제까지"
              onClick={() => navigate('/choose/cafe')}
            />
            <ActionCard
              icon="🚆"
              tone="train"
              title="기차표 사 보기"
              sub="한빛역 발매기 · 역부터 좌석까지"
              onClick={() => navigate('/choose/train')}
            />
          </div>

          <div className="quick-row">
            <button type="button" className="quick" onClick={() => navigate('/records')}>
              <span aria-hidden="true">📒</span> 내 기록
            </button>
            <button type="button" className="quick" onClick={() => navigate('/family')}>
              <span aria-hidden="true">💌</span> 가족 미션
            </button>
          </div>
        </>
      )}

      <section className="btn-stack" aria-label="알고 계셨나요?">
        <h2 className="eyebrow">알고 계셨나요?</h2>
        {STATS.map((s) => (
          <div key={s.number} className="panel stat">
            <span className="stat__number">{s.number}</span>
            <span>{s.text}</span>
            <span className="stat__source">
              출처: {s.org} 「{s.dataName}」 ({s.year})
            </span>
          </div>
        ))}
      </section>
    </Layout>
  )
}

type ActionCardProps = {
  icon: string
  tone: 'cafe' | 'train'
  title: string
  sub: string
  onClick: () => void
}

function ActionCard({ icon, tone, title, sub, onClick }: ActionCardProps) {
  return (
    <button type="button" className={`action action--${tone}`} onClick={onClick}>
      <span className="action__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="action__text">
        <span className="action__title">{title}</span>
        <span className="action__sub">{sub}</span>
      </span>
      <span className="action__arrow" aria-hidden="true">
        ›
      </span>
    </button>
  )
}
