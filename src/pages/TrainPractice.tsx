import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import StepBar from '../components/StepBar.tsx'

// 화면 4. 기차표 예매 연습 — 가상 「한빛역」 발매기 (docs/PRD.md 6장)
// 6단계에서 실제 예매 흐름을 채웁니다. 지금은 뼈대만.
export default function TrainPractice() {
  const navigate = useNavigate()

  return (
    <Layout homeLabel="연습 그만하기">
      <StepBar steps={['도착역', '날짜', '시간', '인원', '좌석', '결제', '완료']} current={0} />
      <div className="placeholder">한빛역 발매기 화면이 여기에 들어가요.</div>
      <p className="guide-bar">👉 이 화면은 준비 중이에요. 아래 버튼으로 기록 화면을 볼 수 있어요.</p>
      <button type="button" className="btn btn--go" onClick={() => navigate('/records')}>
        기록 화면 보기
      </button>
    </Layout>
  )
}
