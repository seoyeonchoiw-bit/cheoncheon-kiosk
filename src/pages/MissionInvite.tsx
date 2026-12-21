import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import { findAnyMission, parseSender } from '../data/missions.ts'

// N1. 어르신이 받은 미션 링크를 열었을 때 (/m?mission=…&from=손녀)
export default function MissionInvite() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const mission = findAnyMission(params.get('mission'))
  const sender = parseSender(params.get('from')) ?? '가족'

  if (!mission) {
    return (
      <Layout>
        <h1 className="title">링크를 다시 확인해 주세요</h1>
        <div className="card">미션을 찾지 못했어요. 보낸 분께 링크를 다시 받아 보세요. 대신 연습은 바로 할 수 있어요.</div>
        <button type="button" className="btn btn--go btn--big" onClick={() => navigate('/')}>
          연습하러 가기
        </button>
      </Layout>
    )
  }

  function start(mode: 'guide' | 'solo') {
    const q = new URLSearchParams({ mode, mission: mission!.id, from: sender, t: String(Date.now()) })
    if (mission!.kind === 'cafe') q.set('level', '1')
    navigate(`/practice/${mission!.kind}?${q.toString()}`)
  }

  return (
    <Layout>
      <h1 className="title">💌 {sender}가 보낸 미션이 왔어요!</h1>
      <div className="card card--mission">
        <span className="card__label">{mission.kind === 'cafe' ? '☕ 햇살다방' : '🚆 한빛역'} 미션</span>
        {mission.text}
      </div>
      <p className="subtitle">끝까지 해내면 {sender}에게 결과를 보낼 수 있어요. 천천히 해도 괜찮아요.</p>
      <div className="btn-stack">
        <button type="button" className="btn btn--go btn--big" onClick={() => start('guide')}>
          👆 따라하기로 시작
        </button>
        <button type="button" className="btn" onClick={() => start('solo')}>
          ✋ 혼자 해 보기로 시작
        </button>
      </div>
    </Layout>
  )
}
