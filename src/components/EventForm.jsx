import { useState, useEffect } from "react";

export default function EventForm({ onEventCreate, onEventUpdate, onEventDelete, onClose, existingEvent }) {
  function addTime(startTime, minutes) {
    const [startHours, startMinutes] = startTime.split(":").map((num) => (parseInt(num, 10)))

    return `${startHours + Math.floor((startMinutes + minutes) / 60)}:${String((startMinutes + minutes) % 60).padEnd(2, "0")}`
  }

  const [eventTitle, setEventTitle] = useState(existingEvent.eventID ? existingEvent.eventTitle : "")
  const [eventStartTime, setEventStartTime] = useState(existingEvent.eventStartTime)
  const [eventEndTime, setEventEndTime] = useState(existingEvent.eventID ? existingEvent.eventEndTime : addTime(existingEvent.eventStartTime, 30))
  const [pattern, setPattern] = useState(existingEvent.eventID ? existingEvent.pattern : "")
  const [patternEndDate, setPatternEndDate] = useState(existingEvent.eventID ? existingEvent.patternEndDate : "")
  const [eventDescription, setEventDescription] = useState(existingEvent.eventID ? existingEvent.eventDescription : "")
  const [eventLocation, setEventLocation] = useState(existingEvent.eventID ? existingEvent.eventLocation : "")
  const [eventReminder, setEventReminder] = useState(existingEvent.eventID ? existingEvent.eventReminder : "")
  const [eventAlarm, setEventAlarm] = useState(existingEvent.eventID ? existingEvent.eventAlarm : "")
  const [eventColor, setEventColor] = useState(existingEvent.eventID ? existingEvent.eventColor : "blue")

  useEffect(() => {
    setEventTitle(existingEvent.eventID ? existingEvent.eventTitle : "")
    setEventStartTime(existingEvent.eventStartTime)
    setEventEndTime(existingEvent.eventID ? existingEvent.eventEndTime : addTime(existingEvent.eventStartTime, 30))
    setPattern(existingEvent.eventID ? existingEvent.pattern : "")
    setPatternEndDate(existingEvent.eventID ? existingEvent.patternEndDate : "")
    setEventDescription(existingEvent.eventID ? existingEvent.eventDescription : "")
    setEventLocation(existingEvent.eventID ? existingEvent.eventLocation : "")
    setEventReminder(existingEvent.eventID ? existingEvent.eventReminder : "")
    setEventAlarm(existingEvent.eventID ? existingEvent.eventAlarm : "")
    setEventColor(existingEvent.eventID ? existingEvent.eventColor : "blue")
  }, [existingEvent])

  const isEdit = !!existingEvent.eventID

  function handleSubmit(opp) {
    if (!eventTitle.trim()) return 

    if (opp === "create") {
      onEventCreate({eventTitle, eventStartTime, eventEndTime, pattern, patternEndDate, eventDescription, eventLocation, eventReminder, eventAlarm, eventColor})
      setEventTitle("")
      setEventDescription("")
      setEventLocation("")
      setEventReminder("")
      setEventAlarm("")
      setEventColor("")
    } else if (opp === "update") {
      onEventUpdate({eventID: existingEvent.eventID, eventTitle, eventStartTime, eventEndTime, pattern, patternEndDate, eventDescription, eventLocation, eventReminder, eventAlarm, eventColor})
      onClose()
    } else if (opp === "delete") {
      onEventDelete(existingEvent.eventID)
      onClose()
    }
  }

  return (
    <div className="task-form">
      <div className="form-content">
        <div className="win-btn-row">
          <button className="win-btn" onClick={onClose}>x</button>
        </div>
        <input className="title-input" type="text" placeholder="Add Title" value={eventTitle} onChange={(e) => setEventTitle(e.target.value)} />

        <input className="time-input" type="text" value={eventStartTime} onChange={(e) => setEventStartTime(e.target.value)} />
        <input className="time-input" type="text" value={eventEndTime} onChange={(e) => setEventEndTime(e.target.value)} />
                
        <div className="notif-btn-row">
          <button className="win-btn" onClick={() => setEventReminder("10")}>10</button>
          <button className="win-btn" onClick={() => setEventReminder("30")}>30</button>
          <button className="win-btn" onClick={() => setEventReminder("60")}>1</button>
          <button className="win-btn" onClick={() => setEventReminder("")}>C</button>
        </div>
        <div className="notif-btn-row">
          <button className="win-btn" onClick={() => setEventAlarm("10")}>10</button>
          <button className="win-btn" onClick={() => setEventAlarm("30")}>30</button>
          <button className="win-btn" onClick={() => setEventAlarm("60")}>1</button>
          <button className="win-btn" onClick={() => setEventAlarm("")}>C</button>
        </div>
        Color:
        <div className="color-btn-row">
          <button className="win-btn" onClick={() => setEventColor("blue")}>B</button>
          <button className="win-btn" onClick={() => setEventColor("red")}>R</button>
          <button className="win-btn" onClick={() => setEventColor("green")}>G</button>
          <button className="win-btn" onClick={() => setEventColor("yellow")}>Y</button>
          <button className="win-btn" onClick={() => setEventColor("purple")}>P</button>
          <button className="win-btn" onClick={() => setEventColor("")}>C</button>
        </div>

        <input className="title-input" type="text" placeholder="Add Location" value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} />
        <textarea placeholder="Add Description" value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} />
        <button className="edit-task-btn" onClick={() => isEdit ? handleSubmit("update") : handleSubmit("create")}>
          { isEdit ? "Update" : "Create" } Event
        </button>
        { isEdit && <button className="edit-task-btn" onClick={() => handleSubmit("delete")}>Delete Event</button> }
      </div>
    </div>
  )
}