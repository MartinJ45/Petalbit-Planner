import { useState, useEffect } from "react";
import { IMaskInput } from "react-imask"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(utc)
dayjs.extend(timezone)

export default function EventForm({ currentItem, onEventCreate, onEventUpdate, onEventDelete, onClose, existingEvent }) {
  const calendarID = 1
  const [title, setTitle] = useState(existingEvent.eventID ? existingEvent.title : "")
  const [description, setDescription] = useState(existingEvent.eventID ? existingEvent.description : "")
  const [location, setLocation] = useState(existingEvent.eventID ? existingEvent.location : "")

  const [startTime, setStartTime] = useState(dayjs(existingEvent.startDateTime).format("HH:mm"))
  const [endTime, setEndTime] = useState(existingEvent.eventID ? dayjs(existingEvent.endDateTime).format("HH:mm") : dayjs(existingEvent.startDateTime).add(30, "minute").format("HH:mm"))
  const [date, setDate] = useState(dayjs(existingEvent.startDateTime).format("MM/DD/YYYY"))
  
  const [allDay, setAllDay] = useState(existingEvent.eventID ? existingEvent.allDay : 0)
  const [recurrenceRule, setRecurrenceRule] = useState(existingEvent.eventID ? existingEvent.recurrenceRule : "")
  const [reminderMinutes, setReminderMinutes] = useState(existingEvent.eventID ? existingEvent.reminderMinutes : 0)
  const [alarm, setAlarm] = useState(existingEvent.eventID ? existingEvent.alarm : 0)
  const [color, setColor] = useState(existingEvent.eventID ? existingEvent.color : "blue")

  useEffect(() => {
    setTitle(existingEvent.eventID ? existingEvent.title : "")
    setDescription(existingEvent.eventID ? existingEvent.description : "")
    setLocation(existingEvent.eventID ? existingEvent.location : "")
    setStartTime(dayjs(existingEvent.startDateTime).format("HH:mm"))
    setEndTime(existingEvent.eventID ? dayjs(existingEvent.endDateTime).format("HH:mm") : dayjs(existingEvent.startDateTime).add(30, "minute").format("HH:mm"))
    setDate(dayjs(existingEvent.startDateTime).format("MM/DD/YYYY"))
    setAllDay(existingEvent.eventID ? existingEvent.allDay : 0)
    setRecurrenceRule(existingEvent.eventID ? existingEvent.recurrenceRule : "")
    setReminderMinutes(existingEvent.eventID ? existingEvent.reminderMinutes : 0)
    setAlarm(existingEvent.eventID ? existingEvent.alarm : 0)
    setColor(existingEvent.eventID ? existingEvent.color : "blue")
  }, [existingEvent])

  const isEdit = !!existingEvent.eventID

  function handleSubmit(opp) {
    const finalTitle = title.trim() || "(No title)"

    const start = dayjs(date).hour(startTime.split(":")[0]).minute(startTime.split(":")[1]).second(0).millisecond(0).utc().toISOString()
    let end
    if (currentItem === "Event"){
      end = dayjs(date).hour(endTime.split(":")[0]).minute(endTime.split(":")[1]).second(0).millisecond(0).utc().toISOString()
    } else {
      end = start
    }

    if (start > end) return

    if (opp === "create") {
      onEventCreate({calendarID, type : currentItem, title : finalTitle, description, location, startDateTime : start, 
                     endDateTime : end, allDay, recurrenceRule, reminderMinutes, alarm, color})
      setTitle("")
      setDescription("")
      setLocation("")
    } else if (opp === "update") {
      onEventUpdate({eventID: existingEvent.eventID, calendarID, title : finalTitle, description, location, 
                    startDateTime : start, endDateTime : end, allDay, recurrenceRule, reminderMinutes, alarm, color})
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
        <input className="title-input" type="text" placeholder="Add Title" value={title} onChange={(e) => setTitle(e.target.value)} />

        <IMaskInput mask="00/00/0000" placeholder="MM/DD/YYYY" 
                    blocks={{MM : {mask : IMask.MaskedRange, from : 1, to: 12}, 
                             DD : {mask : IMask.MaskedRange, from : 1, to : 31},
                             YYYY : {mask : IMask.MaskedRange, from : 1900, to : 2999}}}
                    value={date} onAccept={(value) => setDate(value)} />
        <IMaskInput mask="00:00" placeholder="HH:MM" 
                    blocks={{HH : {mask : IMask.MaskedRange, from : 0, to: 23}, 
                             MM : {mask : IMask.MaskedRange, from : 0, to : 59}}}
                    value={startTime} onAccept={(value) => setStartTime(value)} />
        { currentItem === "Event" && 
          <IMaskInput mask="00:00" placeholder="HH:MM" 
                      blocks={{HH : {mask : IMask.MaskedRange, from : 0, to: 23}, 
                              MM : {mask : IMask.MaskedRange, from : 0, to : 59}}}
                      value={endTime} onAccept={(value) => setEndTime(value)} />
        }

        <div className="notif-btn-row">
          <button className="win-btn" onClick={() => setReminderMinutes(10)}>10</button>
          <button className="win-btn" onClick={() => setReminderMinutes(30)}>30</button>
          <button className="win-btn" onClick={() => setReminderMinutes(60)}>1</button>
        </div>
        <div className="notif-btn-row">
          <button className="win-btn" onClick={() => setAlarm(1)}>Y</button>
        </div>
        Color:
        <div className="color-btn-row">
          <button className="win-btn" onClick={() => setColor("blue")}>B</button>
          <button className="win-btn" onClick={() => setColor("red")}>R</button>
          <button className="win-btn" onClick={() => setColor("green")}>G</button>
          <button className="win-btn" onClick={() => setColor("yellow")}>Y</button>
          <button className="win-btn" onClick={() => setColor("purple")}>P</button>
          <button className="win-btn" onClick={() => setColor("")}>C</button>
        </div>

        <input className="title-input" type="text" placeholder="Add Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <textarea placeholder="Add Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        
        <button className="edit-task-btn" onClick={() => isEdit ? handleSubmit("update") : handleSubmit("create")}>
          { isEdit ? "Update" : "Create" } {currentItem}
        </button>
        { isEdit && <button className="edit-task-btn" onClick={() => handleSubmit("delete")}>Delete {currentItem}</button> }
      </div>
    </div>
  )
}