import { useState, useEffect } from "react"
import { IMaskInput } from "react-imask"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import customParseFormat from "dayjs/plugin/customParseFormat"

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(customParseFormat)

export default function EventForm({ currentItem, position, formAssets, onEventCreate, onEventUpdate, onEventSeriesUpdate, onEventDelete, 
                                    onChildrenDelete, onEventException, onClose, existingEvent }) {
  const calendarID = 1
  const [title, setTitle] = useState(existingEvent.eventID ? existingEvent.title : "")
  const [description, setDescription] = useState(existingEvent.eventID ? existingEvent.description : "")
  const [location, setLocation] = useState(existingEvent.eventID ? existingEvent.location : "")

  const [startTime, setStartTime] = useState(dayjs(existingEvent.startDateTime).format("HH:mm"))
  const [endTime, setEndTime] = useState(existingEvent.eventID ? dayjs(existingEvent.endDateTime).format("HH:mm") : dayjs(existingEvent.startDateTime).add(30, "minute").format("HH:mm"))
  const [date, setDate] = useState(dayjs(existingEvent.startDateTime).format("MM/DD/YYYY"))
  
  const [allDay, setAllDay] = useState(existingEvent.eventID ? existingEvent.allDay : 0)

  const dayOfWeek = dayjs(existingEvent.startDateTime).format("dd").toUpperCase()
  const [recurrenceRule, setRecurrenceRule] = useState(existingEvent.eventID ? existingEvent.recurrenceRule : "")
  const [recRuleDropdown, setRecRuleDropdown] = useState("NONE")
  const [recRuleEndDate, setRecRuleEndDate] = useState("")
  const [recRuleCustom, setRecRuleCustom] = useState([dayOfWeek])

  const [reminderMinutes, setReminderMinutes] = useState(existingEvent.eventID ? String(existingEvent.reminderMinutes % 60).padStart(2, "0") : "00")
  const [reminderHours, setReminderHours] = useState(existingEvent.eventID ? String(Math.floor(existingEvent.reminderMinutes / 60)) : "0")
  const [alarm, setAlarm] = useState(existingEvent.eventID ? existingEvent.alarm : 0)
  const [color, setColor] = useState(existingEvent.eventID ? existingEvent.color : "#4e7adf")

  const defaultColors = ["#f6624f", "#ffca6b", "#ffea84", "#8be364", 
                         "#4e7adf", "#5db0ef", "#9867e0", "#ababab"]
  const [colorDropdown, setColorDropdown] = useState(false)

  const [showRecurPopup, setShowRecurPopup] = useState("") // Update or Delete
  const [updateSeriesRule, setUpdateSeriesRule] = useState("This") // This, Following, or All

  useEffect(() => {
    setTitle(existingEvent.eventID ? existingEvent.title : "")
    setDescription(existingEvent.eventID ? existingEvent.description : "")
    setLocation(existingEvent.eventID ? existingEvent.location : "")

    setStartTime(dayjs(existingEvent.startDateTime).format("HH:mm"))
    setEndTime(existingEvent.eventID ? dayjs(existingEvent.endDateTime).format("HH:mm") : dayjs(existingEvent.startDateTime).add(30, "minute").format("HH:mm"))
    setDate(dayjs(existingEvent.startDateTime).format("MM/DD/YYYY"))

    setAllDay(existingEvent.eventID ? existingEvent.allDay : 0)

    const rule = existingEvent.recurrenceRule || ""
    setRecurrenceRule(rule)
    if (rule.trim()) {
      if (rule.includes("BYDAY")) {
        setRecRuleDropdown("FREQ=WEEKLY;BYDAY")
        setRecRuleCustom(rule.split("BYDAY=")[1].split(";")[0].split(","))
      } else {
        setRecRuleDropdown(rule.split(";")[0])
      }
      if (rule.includes("UNTIL")) {
        setRecRuleEndDate(dayjs.utc(rule.split("UNTIL=")[1].split(";")[0], "YYYYMMDD[T]HHmmss[Z]").format("MM/DD/YYYY"))
      }
    } else {
      setRecRuleDropdown("NONE")
      setRecRuleCustom([dayOfWeek])
    }

    setReminderMinutes(existingEvent.eventID ? String(existingEvent.reminderMinutes % 60).padStart(2, "0") : "00")
    setReminderHours(existingEvent.eventID ? String(Math.floor(existingEvent.reminderMinutes / 60)) : "0")
    setAlarm(existingEvent.eventID ? existingEvent.alarm : 0)
    setColor(existingEvent.eventID ? existingEvent.color : "#4e7adf")
  }, [existingEvent])

  useEffect(() => {
    if (existingEvent.eventID) return

    if (recRuleDropdown === "FREQ=DAILY") {
      setRecRuleEndDate(dayjs(existingEvent.startDateTime).add(1, "month").format("MM/DD/YYYY"))
    } else if (recRuleDropdown === "FREQ=WEEKLY") {
      setRecRuleEndDate(dayjs(existingEvent.startDateTime).add(3, "month").format("MM/DD/YYYY"))
    } else if (recRuleDropdown === "FREQ=MONTHLY") {
      setRecRuleEndDate(dayjs(existingEvent.startDateTime).add(1, "year").format("MM/DD/YYYY"))
    } else if (recRuleDropdown === "FREQ=WEEKLY;BYDAY") {
      setRecRuleEndDate(dayjs(existingEvent.startDateTime).add(3, "month").format("MM/DD/YYYY"))
    } else {
      setRecRuleEndDate("")
    }
  }, [recRuleDropdown])

  const isEdit = !!existingEvent.eventID

  function generateRecurrenceRule() {
    let recRule
    if (recRuleDropdown === "NONE") {
      recRule = ""
    } else if (recRuleDropdown === "FREQ=WEEKLY;BYDAY") {
      const daysOf = recRuleCustom.map((day) => day).join(",")
      recRule = recRuleDropdown + `=${daysOf}`
    } else {
      recRule = recRuleDropdown
    }
    
    if (recRuleEndDate.trim()) {
      recRule = recRule + `;UNTIL=${dayjs(recRuleEndDate).utc().format("YYYYMMDD[T]HHmmss[Z]")}`
    }
    setRecurrenceRule(recRule)
    return recRule
  }

  function addNewParent(finalTitle, start, end, recRule, reminderTime) {
    // Remove parent end date if there is one
    let newRule = existingEvent.recurrenceRule
    if (newRule.includes("UNTIL")) {
      const ruleEndSplit = newRule.split(";UNTIL=")
      // There is more after the UNTIL
      if (ruleEndSplit[1].includes(";")) {
        newRule = ruleEndSplit[0] + ";" + ruleEndSplit[1].split(";")[1]
      } else {
        newRule = ruleEndSplit[0]
      }
    }

    newRule = newRule + `;UNTIL=${dayjs(existingEvent.startDateTime).startOf("day").subtract(1, "day").utc().format("YYYYMMDD[T]HHmmss[Z]")}`

    // Update parent
    onEventUpdate({eventID: existingEvent.eventID, recurrenceRule : newRule, type : existingEvent.type})

    // Kill children of old parent past new parent date
    onChildrenDelete(existingEvent.eventID, start)
    
    // Create a new parent
    onEventCreate({calendarID, type : currentItem, title : finalTitle, description, location, startDateTime : start, 
                   endDateTime : end, allDay, recurrenceRule : recRule, originalStartDateTime : "", 
                   reminderMinutes : reminderTime, alarm, color})
  }

  function handleSubmit(opp) {
    setShowRecurPopup("")

    const finalTitle = title.trim() || "(No title)"

    const start = dayjs(date).hour(startTime.split(":")[0]).minute(startTime.split(":")[1]).second(0).millisecond(0).toISOString()
    let end
    if (currentItem === "Event"){
      end = dayjs(date).hour(endTime.split(":")[0]).minute(endTime.split(":")[1]).second(0).millisecond(0).toISOString()
    } else {
      end = start
    }

    if (start > end) return

    const recRule = generateRecurrenceRule()

    const reminderTime = parseInt(reminderHours) * 60 + parseInt(reminderMinutes)

    if (opp === "Create") {
      onEventCreate({calendarID, type : currentItem, title : finalTitle, description, location, startDateTime : start, 
                     endDateTime : end, allDay, recurrenceRule : recRule, originalStartDateTime : "", 
                     reminderMinutes : reminderTime, alarm, color})
      setTitle("")
      setDescription("")
      setLocation("")
    } else if (opp === "Update") {
      // When updating the event series
      if (!!existingEvent.recurrenceRule) {
        if (updateSeriesRule === "This" && !existingEvent.parentEventID) {
          onEventCreate({parentEventID : existingEvent.eventID, calendarID, type : currentItem, title : finalTitle, 
                         description, location, startDateTime : start, endDateTime : end, allDay, recurrenceRule : recRule,
                         originalStartDateTime : dayjs(existingEvent.startDateTime).toISOString(), 
                         reminderMinutes : reminderTime, alarm, color})
        } else if (updateSeriesRule === "Following") {
          addNewParent(finalTitle, start, end, recurrenceRule, reminderTime)
        } else if (updateSeriesRule === "All") {
          onEventSeriesUpdate({eventID: existingEvent.parentEventID ?? existingEvent.eventID, calendarID, 
                               type : existingEvent.type, title : finalTitle, description, location, 
                               startDateTime : start, endDateTime : end, allDay, recurrenceRule : recRule, 
                               reminderMinutes : reminderTime, alarm, color})
        }
      } else {
        onEventUpdate({eventID: existingEvent.eventID, calendarID, type : existingEvent.type, title : finalTitle, 
                       description, location, startDateTime : start, endDateTime : end, allDay, 
                       recurrenceRule : recRule, reminderMinutes : reminderTime, alarm, color})
      }
      onClose()
    } else if (opp === "Delete") {
      // When deleting an event in the series
      if (!!existingEvent.recurrenceRule && !existingEvent.parentEventID) {
        if (updateSeriesRule === "This") {
          onEventException({ eventID : existingEvent.eventID, originalStartDateTime : dayjs(existingEvent.startDateTime).toISOString() })
        } else if (updateSeriesRule === "Following") {
          // Remove parent end date if there is one
          let newRule = existingEvent.recurrenceRule
          if (newRule.includes("UNTIL")) {
            const ruleEndSplit = newRule.split(";UNTIL=")
            // There is more after the UNTIL
            if (ruleEndSplit[1].includes(";")) {
              newRule = ruleEndSplit[0] + ";" + ruleEndSplit[1].split(";")[1]
            } else {
              newRule = ruleEndSplit[0]
            }
          }

          newRule = newRule + `;UNTIL=${dayjs(existingEvent.startDateTime).startOf("day").subtract(1, "day").utc().format("YYYYMMDD[T]HHmmss[Z]")}`

          onEventUpdate({eventID: existingEvent.eventID, recurrenceRule : newRule, type : existingEvent.type})
        } else if (updateSeriesRule === "All") {
          onEventDelete(existingEvent)
        }
      } else 
      // When deleting an updated event from the series
      if (!!existingEvent.parentEventID) {
        onEventException({ eventID : existingEvent.parentEventID, originalStartDateTime : dayjs(existingEvent.originalStartDateTime).toISOString() })
        onEventDelete(existingEvent)
      } else {
        onEventDelete(existingEvent)
      }
      onClose()
    }
  }

  const isRecurringEvent = !!existingEvent.recurrenceRule

  return (
    <div className={`form form-${position} ${currentItem}`}>
      <img src={formAssets.base} className="form-base base center" />
      <div className="win-btn-row">
        <button className="win-btn" onClick={onClose}>x</button>
      </div>
      <div className="form-content">
        <div className={`title-input ${currentItem}`}>
          <img src={formAssets.boxes.title} />
          <input type="text" placeholder="Add Title" className="title-box"
                 value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className={`date-row ${currentItem}`}>
          <img src={formAssets.icons.date} />
          <p>Date:</p>
          <div className="date-container">
            <img src={formAssets.boxes.date} />
            <IMaskInput mask="00/00/0000" placeholder="MM/DD/YYYY" className="date-box"
                        blocks={{MM : {mask : IMask.MaskedRange, from : 1, to: 12}, 
                                  DD : {mask : IMask.MaskedRange, from : 1, to : 31},
                                  YYYY : {mask : IMask.MaskedRange, from : 1900, to : 2999}}}
                        value={date} onAccept={(value) => setDate(value)} />
          </div>
        </div>
        { allDay === 0 && (
          <div className={`time-row ${currentItem}`}>
            <img src={formAssets.icons.time} />
            { currentItem === "Event" ? (<p>From</p>) : (<p>Due at</p>) }
            <div className="start-time-container">
              <img src={formAssets.boxes.time} />
              <IMaskInput className="time-input"
                          mask="00:00" placeholder="HH:MM" 
                          blocks={{HH : {mask : IMask.MaskedRange, from : 0, to: 23}, 
                                  MM : {mask : IMask.MaskedRange, from : 0, to : 59}}}
                          value={startTime} onAccept={(value) => setStartTime(value)} />
            </div>
            { currentItem === "Event" && (<p>to</p>) }
            { currentItem === "Event" && 
            <div className="start-time-container">
              <img src={formAssets.boxes.time} />
              <IMaskInput className="time-input" 
                          mask="00:00" placeholder="HH:MM" 
                          blocks={{HH : {mask : IMask.MaskedRange, from : 0, to: 23}, 
                                  MM : {mask : IMask.MaskedRange, from : 0, to : 59}}}
                          value={endTime} onAccept={(value) => setEndTime(value)} />
            </div>
            } 
          </div>
        ) }

        { currentItem === "Event" && (
          <div className="all-day-row">
            <div className="all-day-checkbox" onClick={() => setAllDay(allDay === 1 ? 0 : 1)}>
              <img src={formAssets.boxes.checkbox} />
              { allDay === 1 && (<img src={formAssets.icons.check} className="check" />) }
            </div>
            <p>All Day</p>
          </div>
        ) }

        <select value={recRuleDropdown} onChange={(e) => setRecRuleDropdown(e.target.value)}>
          <option value="NONE">None</option>
          <option value="FREQ=DAILY">Daily</option>
          <option value="FREQ=WEEKLY">Weekly</option>
          <option value="FREQ=MONTHLY">Monthly</option>
          <option value="FREQ=YEARLY">Yearly</option>
          <option value="FREQ=WEEKLY;BYDAY">Custom</option>
        </select>
        { recRuleDropdown !== "NONE" &&
          <IMaskInput mask="00/00/0000" placeholder="MM/DD/YYYY" 
                    blocks={{MM : {mask : IMask.MaskedRange, from : 1, to: 12}, 
                            DD : {mask : IMask.MaskedRange, from : 1, to : 31},
                            YYYY : {mask : IMask.MaskedRange, from : 1900, to : 2999}}}
                    value={recRuleEndDate} onAccept={(value) => setRecRuleEndDate(value)} />
        }
        { recRuleDropdown === "FREQ=WEEKLY;BYDAY" &&
          <div>
            <input type="checkbox" checked={recRuleCustom.includes("SU")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("SU") ? 
                                                    prev.filter((day) => day !== "SU") : [...prev, "SU"])}/>
            <input type="checkbox" checked={recRuleCustom.includes("MO")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("MO") ? 
                                                    prev.filter((day) => day !== "MO") : [...prev, "MO"])}/>
            <input type="checkbox" checked={recRuleCustom.includes("TU")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("TU") ? 
                                                    prev.filter((day) => day !== "TU") : [...prev, "TU"])}/>
            <input type="checkbox" checked={recRuleCustom.includes("WE")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("WE") ? 
                                                    prev.filter((day) => day !== "WE") : [...prev, "WE"])}/>
            <input type="checkbox" checked={recRuleCustom.includes("TH")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("TH") ? 
                                                    prev.filter((day) => day !== "TH") : [...prev, "TH"])}/>
            <input type="checkbox" checked={recRuleCustom.includes("FR")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("FR") ? 
                                                    prev.filter((day) => day !== "FR") : [...prev, "FR"])}/>
            <input type="checkbox" checked={recRuleCustom.includes("SA")} 
                  onChange={() => setRecRuleCustom(prev => prev.includes("SA") ? 
                                                    prev.filter((day) => day !== "SA") : [...prev, "SA"])}/>
          </div>
        }

        <div className="location-row">
          <img src={formAssets.icons.location} />
          <div className="location-container">
            <img src={formAssets.boxes.location} />
            <input type="text" placeholder="Add Location" value={location} className="location-box"
                   onChange={(e) => setLocation(e.target.value)} />
          </div>
        </div>

        <div className="notif-row">
          <img src={formAssets.icons.notif} />
          <p>Notify me</p>
          <div className="notif-container">
            <img src={formAssets.boxes.notif} />
            <IMaskInput className="reminder-input" 
                        mask="h"
                        placeholder="0"
                        blocks={{h : {mask : IMask.MaskedRange, from : 0, to : 999}}}
                        value={reminderHours}
                        onAccept={(value) => setReminderHours(value)}/>
          </div>
          <p>hour{ reminderHours !== "1" ? "s" : "" },</p>
          <div className="notif-container">
            <img src={formAssets.boxes.notif} /> 
            <IMaskInput className="reminder-input" 
                        mask="mm"
                        placeholder="00"
                        blocks={{mm : {mask : IMask.MaskedRange, from : 0, to : 99}}}
                        value={reminderMinutes}
                        onAccept={(value) => value.length === 1 && 
                          parseInt(value) > 5 ? setReminderMinutes("0" + value) : setReminderMinutes(value)}/>
          </div>
          <p>minute{ reminderMinutes !== "1" ? "s" : "" } before</p>
        </div>

        <div className="alarm-row">
          <div className="alarm-checkbox" onClick={() => setAlarm(alarm === 1 ? 0 : 1)}>
            <img src={formAssets.boxes.checkbox} />
            { alarm === 1 && (<img src={formAssets.icons.check} className="check" />) }
          </div>
          <p>Set an alarm</p>
        </div>
        
        <div className="color-row">
          <img src={formAssets.icons.colorPicker} />
          <p>{currentItem} Color</p>
        </div>
        
        <div className="color-options">
          <div className="color-btn-row">
            <img src={formAssets.colorOptions.colorBox} className="color-box" />
            {defaultColors.map((btnColor) => (
              <div className="color-btn-container" onClick={() => setColor(btnColor)}>
                <div className="color-btn" style={{backgroundColor: btnColor}} />
                { color === btnColor ? (<img src={formAssets.colorOptions.colorSelected} 
                                            className="color-btn-select" />) : 
                                      (<img src={formAssets.colorOptions.colorBtnOutline} 
                                            className="color-btn-outline" />)}
              </div>
            ))}
            <div className="color-dropdown-container" onClick={() => setColorDropdown(!colorDropdown)}>
              { colorDropdown ? (<img src={formAssets.colorOptions.dropdownOpen} className="color-dropdown" />) : 
                                (<img src={formAssets.colorOptions.dropdownClose} className="color-dropdown" />) }
            </div>
          </div>
          { colorDropdown && (
            <div className="color-dropdown-panel">
              <img src={formAssets.colorOptions.dropdownBox} className="color-dropdown-box" />
              <p>Recents:</p>
            </div>
          ) }
        </div>

        <textarea placeholder="Add Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        
        <button className="edit-task-btn" onClick={() => {generateRecurrenceRule(); isEdit ? (isRecurringEvent && dayjs(existingEvent.startDateTime).format("MM/DD/YYYY") === date ? setShowRecurPopup("Update") : handleSubmit("Update")) : handleSubmit("Create")}}>
          { isEdit ? "Update" : "Create" } {currentItem}
        </button>
        { isEdit && <button className="edit-task-btn" onClick={() => isRecurringEvent ? setShowRecurPopup("Delete") : handleSubmit("Delete")}>Delete {currentItem}</button> }
      
        { showRecurPopup !== "" && (
          <div className="recur-popup-cancel" onClick={() => setShowRecurPopup("")}>
            <div className="recur-popup" onClick={(e) => e.stopPropagation()}> 
              <p>{showRecurPopup} Recurring Event</p>

              { existingEvent.recurrenceRule === recurrenceRule && (
                <div className="recur-popup-row">
                  <input type="radio" onChange={() => setUpdateSeriesRule("This")} checked={updateSeriesRule === "This"}/>
                  <p>This event</p>
                </div>
              )}
              <div className="recur-popup-row">
                <input type="radio" onChange={() => setUpdateSeriesRule("Following")} checked={updateSeriesRule === "Following"}/>
                <p>This and following events</p>
              </div>
              <div className="recur-popup-row">
                <input type="radio" onChange={() => setUpdateSeriesRule("All")} checked={updateSeriesRule === "All"}/>
                <p>All events</p>
              </div>
              <div className="recur-popup-row">
                <button className="recur-popup-btn" onClick={() => setShowRecurPopup("")}>Cancel</button>
                <button className="recur-popup-btn" onClick={() => handleSubmit(showRecurPopup)}>Ok</button>
              </div>

            </div>
          </div>
        ) }
      </div>
    </div>
  )
}