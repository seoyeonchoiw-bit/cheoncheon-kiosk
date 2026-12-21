import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import StepBar from '../components/StepBar.tsx'

// 화면 3. 카페 주문 연습 — 가상 「햇살다방」 (docs/PRD.md 6장)
// 3단계에서 실제 주문 흐름을 채웁니다. 지금은 뼈대만.
export default function CafePractice() {
  const navigate = useNavigate()

  return (
    <Layout homeLabel="연습 그만하기">
      <StepBar steps={['메뉴', '옵션', '장바구니', '결제', '완료']} current={0} />
      <div className="placeholder">햇살다방 키오스크 화면이 여기에 들어가요.</div>
      <p className="guide-bar">👉 이 화면은 준비 중이에요. 아래 버튼으로 기록 화면을 볼 수 있어요.</p>
      <button type="button" className="btn btn--go" onClick={() => navigate('/records')}>
        기록 화면 보기
      </button>
    </Layout>
  )
}
