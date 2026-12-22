import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import { findAnyMission } from '../data/missions.ts'
import { formatDuration } from '../lib/format.ts'
import { callName } from '../lib/nickname.ts'
import { MODE_NAMES } from '../lib/stats.ts'

// N1. 어르신이 보낸 결과 링크를 가족이 열었을 때 (/r?m=…&n=…&s=…&e=…&mode=…)
// 링크에 담긴 값(닉네임·시간·실수·미션)만 보여 줍니다. 데이터베이스는 열지 않습니다.
export default function ResultCard() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const mission = findAnyMission(params.get('m'))
  const sec = Number(params.get('s'))
  const mistakes = Number(params.get('e'))
  const nickname = (params.get('n') ?? '').trim().slice(0, 10)
  const mode = params.get('mode') ?? 'guide'
  const valid = mission && Number.isFinite(sec) && sec > 0 && sec < 86400 && Number.isFinite(mistakes) && mistakes >= 0

  return (
    <Layout>
      {!valid ? (
        <>
          <h1 className="title">결과를 열지 못했어요</h1>
          <div className="card">링크가 잘렸을 수 있어요. 다시 보내 달라고 해 보세요.</div>
        </>
      ) : (
        <>
          <h1 className="title">🎉 {callName(nickname, '어르신')}이 미션을 해냈어요!</h1>
          <div className="kiosk kiosk--done">
            <div className="card card--mission">
              <span className="card__label">{mission!.kind === 'cafe' ? '☕ 햇살다방' : '🚆 한빛역'} 미션</span>
              {mission!.text}
            </div>
            <div className="done__stats">
              <div className="done__stat">
                <span className="card__label">걸린 시간</span>
                <strong>{formatDuration(sec)}</strong>
              </div>
              <div className="done__stat">
                <span className="card__label">실수</span>
                <strong>{Math.floor(mistakes)}번</strong>
              </div>
            </div>
            <p className="save-note">연습 방법: {MODE_NAMES[mode] ?? '따라하기'}</p>
          </div>
          <p className="guide-bar">칭찬 한마디 보내 드리면 다음 연습에 큰 힘이 돼요 💛</p>
        </>
      )}
      <div className="btn-stack">
        <button type="button" className="btn btn--go" onClick={() => navigate('/family')}>
          💌 새 미션 보내기
        </button>
        <button type="button" className="btn" onClick={() => navigate('/')}>
          나도 연습해 보기
        </button>
      </div>
    </Layout>
  )
}
