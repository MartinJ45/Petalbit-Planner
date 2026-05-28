export default function DayView({ date, onViewChange }) {
  return (
    <div className="container">
      <div className="page">
        <button onClick={() => onViewChange("week")}>Week</button>
      </div>
      <div className="page">
        <h1>{date.format("dddd, MMMM D, YYYY")}</h1>
      </div>
    </div>
  )
}