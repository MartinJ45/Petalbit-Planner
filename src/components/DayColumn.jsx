export default function DayColumn({ date, onViewChange, onDateChange }) {
  return (
    <div className="day-column">
        <div onClick={() => { onViewChange("day"); onDateChange(date); }} className="day-header">
            <h2>{date.format("ddd D")}</h2>
        </div>
        <div className="events">

        </div>
    </div>
  )
}