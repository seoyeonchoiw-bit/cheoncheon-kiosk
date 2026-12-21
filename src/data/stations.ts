// 가상 「한빛역」 발매기 데이터 (실제 역·열차·회사와 관계없음)
export const START_STATION = '한빛역'

export type Station = { id: string; name: string; minutes: number; fare: number }

export const STATIONS: Station[] = [
  { id: 'bada', name: '바다역', minutes: 95, fare: 18000 },
  { id: 'solsup', name: '솔숲역', minutes: 40, fare: 8000 },
  { id: 'deulkkot', name: '들꽃역', minutes: 55, fare: 11000 },
  { id: 'danpung', name: '단풍역', minutes: 70, fare: 14000 },
  { id: 'gureum', name: '구름역', minutes: 120, fare: 23000 },
  { id: 'hosu', name: '호수역', minutes: 30, fare: 6000 },
]

export type Train = { id: string; name: string; depart: string }

export const TRAINS: Record<'morning' | 'afternoon' | 'evening', Train[]> = {
  morning: [
    { id: 'm1', name: '햇살호 101', depart: '08:10' },
    { id: 'm2', name: '바람호 203', depart: '09:40' },
    { id: 'm3', name: '햇살호 105', depart: '11:20' },
  ],
  afternoon: [
    { id: 'a1', name: '바람호 211', depart: '13:05' },
    { id: 'a2', name: '햇살호 113', depart: '15:30' },
    { id: 'a3', name: '바람호 217', depart: '17:00' },
  ],
  evening: [
    { id: 'e1', name: '햇살호 121', depart: '18:40' },
    { id: 'e2', name: '바람호 225', depart: '20:10' },
    { id: 'e3', name: '햇살호 129', depart: '21:30' },
  ],
}

/** 어르신(경로) 할인 비율 — 연습용 가상 요금 */
export const SENIOR_RATE = 0.7

export function station(id: string): Station {
  const s = STATIONS.find((x) => x.id === id)
  if (!s) throw new Error(`역 없음: ${id}`)
  return s
}

export function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number)
  const total = h * 60 + m + minutes
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
