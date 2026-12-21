import type { ReactNode } from 'react'

export type Kind = 'cafe' | 'train'
export type Mode = 'guide' | 'solo' | 'challenge'

/** 화면을 그릴 때 받는 도구 */
export type ScreenCtx = {
  /** 이 화면 안에서 몇 번째 정답까지 왔는지 (0부터) */
  targetIdx: number
  /** 버튼 id를 넘기면 강조·손가락 표시 여부와 누를 때 할 일을 돌려줌 */
  button: (id: string) => {
    onClick: () => void
    highlight: boolean
    pointer: boolean
  }
}

/**
 * 연습의 한 화면.
 * 규칙은 단순하게: 화면마다 "정답 버튼 id"를 순서대로 적어 두고(targets),
 * 그 밖의 버튼을 누르면 실수로 세고 화면은 바뀌지 않습니다. (docs/PRD.md 11장)
 */
export type Screen = {
  id: string
  /** 실수를 모을 단계 이름 (mistakes_by_step의 키) */
  group: string
  /** 단계 막대에서 몇 번째 칸인지 */
  bar: number
  /** 정답 버튼 id를 누를 순서대로 */
  targets: string[]
  /** 정답마다 보여 줄 큰 글씨 안내 */
  guide: string[]
  /** 틀린 버튼을 눌렀을 때 문구. "괜찮아요!"로 시작 */
  wrong: (pressedId: string, targetIdx: number) => string
  /** 키오스크 아래 띠에 보여 줄 지금까지 고른 내용 (예: 담은 메뉴·합계) */
  status?: string
  /** 장바구니·결제처럼 "이전으로"를 보여 줄 화면 */
  allowBack?: boolean
  render: (ctx: ScreenCtx) => ReactNode
}

export type Scenario = {
  kind: Kind
  missionText: string
  barLabels: string[]
  screens: Screen[]
}
