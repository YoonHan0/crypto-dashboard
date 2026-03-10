import { INTERVALS, Interval } from '../../types'

interface Props {
  selected: Interval
  onChange: (v: Interval) => void
}

export default function IntervalSelector({ selected, onChange }: Props) {
  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-800 flex-shrink-0">
      {INTERVALS.map((item) => (
        <button
          key={item.value}
          onClick={() => onChange(item.value)}
          className={[
            'px-3 py-1 text-xs rounded font-medium transition-colors',
            selected === item.value
              ? 'bg-yellow-400 text-black'
              : 'text-gray-400 hover:text-white hover:bg-gray-800',
          ].join(' ')}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
