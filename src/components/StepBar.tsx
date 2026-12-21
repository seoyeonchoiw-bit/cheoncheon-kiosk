type StepBarProps = {
  steps: string[]
  current: number
}

// 연습 화면 위 단계 막대: 지금 어디까지 왔는지 보여 줍니다 (docs/PRD.md 6장).
// 지금 단계 이름을 크게, 아래에 전체 단계를 칸으로 보여 줍니다.
export default function StepBar({ steps, current }: StepBarProps) {
  return (
    <div className="progress-bar">
      <p className="progress-bar__now">
        <span className="progress-bar__count">
          {current + 1}/{steps.length}
        </span>
        {steps[current]}
      </p>
      <ol className="progress-bar__track" aria-label="진행 단계">
        {steps.map((label, i) => {
          const state = i < current ? ' is-done' : i === current ? ' is-now' : ''
          return (
            <li key={label} className={`progress-bar__seg${state}`} aria-current={i === current ? 'step' : undefined}>
              <span className="progress-bar__label">{label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
