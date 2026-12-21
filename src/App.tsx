import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './pages/Home.tsx'
import Choose from './pages/Choose.tsx'
import CafePractice from './pages/CafePractice.tsx'
import TrainPractice from './pages/TrainPractice.tsx'
import Records from './pages/Records.tsx'

// 화면 5개 (docs/PRD.md 6장)
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/choose/:kind" element={<Choose />} />
      <Route path="/practice/cafe" element={<CafePractice />} />
      <Route path="/practice/train" element={<TrainPractice />} />
      <Route path="/records" element={<Records />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
