export default function DayColumn({ date, onViewChange, onDateChange }) {
  const timeBlocks = Array.from({ length: 48 }, (_, i) => i)

  return (
    <div className="day-column">
      <div className="events">
        {timeBlocks.map((block) => (
          <div key={block} className="time-block">
            {block % 2 === 0 ? `${Math.floor(block / 2) }:00` : ""}
          </div>
        ))}
      </div>
    </div>
  )
}