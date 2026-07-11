import dayjs from "dayjs"

export default function MonthCalendar({ startOfMonth, setStartOfMonth, setWeek }) {
  const monthCalendarWeeks = Array.from({ length: 6 }, (_, i) => {
    return startOfMonth.startOf("week").add(i, "week")
  })

  return (
    <div className="month-calendar">
      <div className="month-calendar-header">
        <button className="month-calendar-arrow" onClick={() => setStartOfMonth(startOfMonth.subtract(1, "month"))}>&lt;</button>
        <p>{startOfMonth.format("MMMM YYYY")}</p>
        <button className="month-calendar-arrow" onClick={() => setStartOfMonth(startOfMonth.add(1, "month"))}>&gt;</button>
      </div>
      { monthCalendarWeeks.map((start) => {
          const days = Array.from({ length: 7 }, (_, i) => {
            return start.add(i, "day")
          })
          return (
            <div className="month-calendar-week" onClick={() => setWeek(start)}>
              {days.map((day) => (
                <p className="month-calendar-day" 
                    style={day.format("YYYY-MM-DD") === dayjs().format("YYYY-MM-DD") ? {backgroundColor:"orchid"} : {}}>
                  {day.date()}
                </p>))}
            </div>
          )
      })}
    </div>
  )
}