import { useState } from 'react'
import Layout from '../components/Layout.tsx'
import { CAFE_MISSIONS, SENDERS, TRAIN_MISSIONS } from '../data/missions.ts'
import type { Sender } from '../data/missions.ts'
import { absoluteUrl, shareLink } from '../lib/share.ts'

// N1. 손주 미션 링크 만들기 (docs/PRD.md 5-2)
// 링크 주소에는 미션 번호와 "보내는 사람(손녀/손자…)"만 들어갑니다. 이름·연락처는 넣지 않습니다.
export default function Family() {
  const [sender, setSender] = useState<Sender>('손녀')
  const missions = [...CAFE_MISSIONS, ...TRAIN_MISSIONS]
  const [missionId, setMissionId] = useState(missions[0].id)
  const [msg, setMsg] = useState<string | null>(null)

  const mission = missions.find((m) => m.id === missionId)!
  const path = `/m?${new URLSearchParams({ mission: missionId, from: sender }).toString()}`
  const url = absoluteUrl(path)

  async function send() {
    const r = await shareLink(
      '천천히 키오스크 미션',
      `${sender}가 보낸 키오스크 연습 미션이에요: ${mission.text}`,
      url,
    )
    setMsg(
      r === 'shared'
        ? '보냈어요!'
        : r === 'copied'
          ? '링크를 복사했어요. 카톡 대화창에 붙여 넣어 보내 주세요.'
          : '자동으로 보내지 못했어요. 아래 주소를 길게 눌러 복사해 주세요.',
    )
  }

  return (
    <Layout>
      <div>
        <h1 className="title">💌 가족이 미션 보내기</h1>
        <p className="subtitle">미션을 골라 링크를 보내면, 어르신이 혼자 연습하고 결과를 돌려보낼 수 있어요.</p>
      </div>

      <section className="btn-stack" aria-label="보내는 사람">
        <h2 className="section-title">1. 나는 어르신의…</h2>
        <div className="chip-row">
          {SENDERS.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip${s === sender ? ' chip--on' : ''}`}
              aria-pressed={s === sender}
              onClick={() => setSender(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      <section className="btn-stack" aria-label="미션 고르기">
        <h2 className="section-title">2. 미션 고르기</h2>
        {missions.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`btn btn--sub mission-pick${m.id === missionId ? ' mission-pick--on' : ''}`}
            aria-pressed={m.id === missionId}
            onClick={() => setMissionId(m.id)}
          >
            <span aria-hidden="true">{m.kind === 'cafe' ? '☕' : '🚆'}</span> {m.text}
          </button>
        ))}
      </section>

      <section className="btn-stack" aria-label="보내기">
        <h2 className="section-title">3. 보내기</h2>
        <button type="button" className="btn btn--go btn--big" onClick={send}>
          📤 미션 링크 보내기
        </button>
        {msg && (
          <p className="save-note" role="status">
            {msg}
          </p>
        )}
        <p className="link-box">{url}</p>
      </section>
    </Layout>
  )
}
