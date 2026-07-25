import dayjs from "dayjs"

export default function MonthCalendar({ assets, startOfMonth, setStartOfMonth, setWeek }) {
  const monthCalendarWeeks = Array.from({ length: 6 }, (_, i) => {
    return startOfMonth.startOf("week").add(i, "week")
  })

  return (
    <div className="month-calendar">
      <img src={assets.weeklyView.monthCalendar} className="calendar-base" />
      <div className="month-calendar-header">
        <div className="month-calendar-arrow" onClick={() => setStartOfMonth(startOfMonth.subtract(1, "month"))} />
        <p>{startOfMonth.format("MMMM YYYY")}</p>
        <div className="month-calendar-arrow" onClick={() => setStartOfMonth(startOfMonth.add(1, "month"))} />
      </div>

      <div className="calendar-days-grid">
        <div className="month-calendar-week">
          { Array.from({ length: 7 }, (_, i) => {return startOfMonth.startOf("week").add(i, "day")}).map((day) => <p className="month-calendar-day">{day.format("dd")[0]}</p>) }
        </div>
        { monthCalendarWeeks.map((start) => {
            const days = Array.from({ length: 7 }, (_, i) => {
              return start.add(i, "day")
            })
            return (
              <div className="month-calendar-week" onClick={() => setWeek(start)}>
                {days.map((day) => (
                  <div className={`month-calendar-day ${day.month() !== startOfMonth.month() ? "unfocussed" : ""}`}> 
                    { day.format("YYYY-MM-DD") === dayjs().format("YYYY-MM-DD") ? <img src={assets.weeklyView.monthCalendarToday} /> : <></> }
                    <p> {day.date()} </p>
                  </div>))}
              </div>
            )
        })}
      </div>
    </div>
  )
}