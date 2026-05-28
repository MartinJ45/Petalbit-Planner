import DayColumn from "./DayColumn.jsx"
import dayjs from "dayjs"

export default function WeekView({ onViewChange, onDateChange }) {
  const startOfWeek = dayjs().startOf("week")

  const days = Array.from({ length: 7 }, (_, i) => {
    return startOfWeek.add(i, "day")
  })

  return (
    <div className="container">
      <div className="page">
        <div className="week-grid">
          {days.map((day) => (
              <DayColumn key={day.toString()} date={day} onViewChange={onViewChange} onDateChange={onDateChange} />
          ))}
        </div>
      </div>
    </div>
  );
}