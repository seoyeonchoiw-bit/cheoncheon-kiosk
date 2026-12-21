// 연습 미션. 미션이 정답 버튼을 정합니다. (docs/PRD.md 6장)
export type CafeMission = {
  id: string
  kind: 'cafe'
  text: string
  place: 'here' | 'togo'
  drink: string
  temp: 'hot' | 'iced'
  size: 'regular' | 'large'
  /** 디저트 권유 창에서 고를 디저트 (없으면 "괜찮아요") */
  dessert?: string
}

export type TrainMission = {
  id: string
  kind: 'train'
  text: string
  station: string
  day: 'today' | 'tomorrow' | 'after'
  period: 'morning' | 'afternoon' | 'evening'
  seniors: number
}

export const CAFE_MISSIONS: CafeMission[] = [
  {
    id: 'cafe-latte-togo',
    kind: 'cafe',
    text: '따뜻한 카페라떼 1잔을 포장으로 주문해 보세요',
    place: 'togo',
    drink: 'latte',
    temp: 'hot',
    size: 'regular',
  },
  {
    id: 'cafe-americano-iced',
    kind: 'cafe',
    text: '차가운 아메리카노 큰 것 1잔을 매장에서 먹고 가요',
    place: 'here',
    drink: 'americano',
    temp: 'iced',
    size: 'large',
  },
  {
    id: 'cafe-yuja-muffin',
    kind: 'cafe',
    text: '따뜻한 유자차 1잔과 초코머핀을 포장으로 주문해 보세요',
    place: 'togo',
    drink: 'yuja',
    temp: 'hot',
    size: 'regular',
    dessert: 'muffin',
  },
]

export const TRAIN_MISSIONS: TrainMission[] = [
  {
    id: 'train-bada-tomorrow',
    kind: 'train',
    text: '내일 오전, 바다역 가는 표를 어르신 1명으로 사 보세요',
    station: 'bada',
    day: 'tomorrow',
    period: 'morning',
    seniors: 1,
  },
]

export function findCafeMission(id: string | null): CafeMission {
  return CAFE_MISSIONS.find((m) => m.id === id) ?? CAFE_MISSIONS[0]
}

export function findTrainMission(id: string | null): TrainMission {
  return TRAIN_MISSIONS.find((m) => m.id === id) ?? TRAIN_MISSIONS[0]
}

export type AnyMission = CafeMission | TrainMission

/** 링크로 받은 미션 id 찾기 (없으면 null) */
export function findAnyMission(id: string | null): AnyMission | null {
  return [...CAFE_MISSIONS, ...TRAIN_MISSIONS].find((m) => m.id === id) ?? null
}

/** 손주 미션 링크에서 고르는 "보내는 사람" (자유 입력 없이 고르기만 → 개인정보 없음) */
export const SENDERS = ['손녀', '손자', '딸', '아들', '가족'] as const
export type Sender = (typeof SENDERS)[number]

export function parseSender(v: string | null): Sender | null {
  return (SENDERS as readonly string[]).includes(v ?? '') ? (v as Sender) : null
}
