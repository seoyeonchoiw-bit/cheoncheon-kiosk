import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.tsx'
import Choose from './pages/Choose.tsx'
import CafePractice from './pages/CafePractice.tsx'
import TrainPractice from './pages/TrainPractice.tsx'
import Records from './pages/Records.tsx'
import Family from './pages/Family.tsx'
import MissionInvite from './pages/MissionInvite.tsx'
import ResultCard from './pages/ResultCard.tsx'

// 화면 5개 (docs/PRD.md 6장)
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/choose/:kind" element={<Choose />} />
      <Route path="/practice/cafe" element={<CafePractice />} />
      <Route path="/practice/train" element={<TrainPractice />} />
      <Route path="/records" element={<Records />} />
      {/* 있으면 좋은 기능 N1: 손주 미션 링크 */}
      <Route path="/family" element={<Family />} />
      <Route path="/m" element={<MissionInvite />} />
      <Route path="/r" element={<ResultCard />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
