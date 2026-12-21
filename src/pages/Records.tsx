import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import { getNickname } from '../lib/nickname.ts'

// 화면 5. 결과·내 기록 (docs/PRD.md 6장)
// 4단계에서 Supabase 기록을 연결합니다. 지금은 비어 있을 때 화면만.
export default function Records() {
  const navigate = useNavigate()
  const nickname = getNickname() ?? '손님'

  return (
    <Layout>
      <h1 className="title">{nickname}님의 연습 기록</h1>
      <div className="card">
        <p>아직 연습 기록이 없어요. 첫 연습을 시작해 볼까요?</p>
      </div>
      <div className="btn-stack">
        <button type="button" className="btn btn--go btn--big" onClick={() => navigate('/choose/cafe')}>
          ☕ 카페에서 주문해 보기
        </button>
        <button type="button" className="btn" onClick={() => navigate('/')}>
          연습하러 가기
        </button>
      </div>
    </Layout>
  )
}
