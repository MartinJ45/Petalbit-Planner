import { useState, useEffect, useRef } from "react"
import { IMaskInput } from "react-imask"
import dayjs from "dayjs"
import utc from "dayjs/plugin/utc"
import timezone from "dayjs/plugin/timezone"
import customParseFormat from "dayjs/plugin/customParseFormat"
import ColorPickerPopup from './ColorPickerPopup';
import Scrollbar from "./Scrollbar"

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
  const [showRecRuleDropdown, setShowRecRuleDropdown] = useState(false)
  const recRuleOptions = {"NONE": "None",
                          "FREQ=DAILY": "Daily",
                          "FREQ=WEEKLY": "Weekly",
                          "FREQ=MONTHLY": "Monthly",
                          "FREQ=YEARLY": "Annually",
                          "FREQ=WEEKLY;BYDAY": "Custom",
                         }

  const [reminderMinutes, setReminderMinutes] = useState(existingEvent.eventID ? String(existingEvent.reminderMinutes % 60).padStart(2, "0") : "00")
  const [reminderHours, setReminderHours] = useState(existingEvent.eventID ? String(Math.floor(existingEvent.reminderMinutes / 60)) : "0")
  const [alarm, setAlarm] = useState(existingEvent.eventID ? existingEvent.alarm : 0)
  const [color, setColor] = useState(existingEvent.eventID ? existingEvent.color : "#4e7adf")
  const [wheelColor, setWheelColor] = useState("#ff0000")

  const defaultColors = ["#f6624f", "#ffca6b", "#ffea84", "#8be364", 
                         "#4e7adf", "#5db0ef", "#9867e0", "#ababab"]
  const recentColors = JSON.parse(localStorage.getItem("recentColors") ?? "[]")
  const [colorDropdown, setColorDropdown] = useState(false)

  const [wheelPickerOpen, setWheelPickerOpen] = useState(false);
  const wheelRef = useRef(null);

  const [showRecurPopup, setShowRecurPopup] = useState("") // Update or Delete
  const [updateSeriesRule, setUpdateSeriesRule] = useState("This") // This, Following, or All

  const descriptionHeight = (currentItem === "Task" ? 168 : 153) - (recRuleDropdown !== "NONE" ? 15 : 0) - (recRuleDropdown === "FREQ=WEEKLY;BYDAY" ? 20 : 0) - (colorDropdown ? 27 : 0)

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

  function addRecentColor(color) {
    let colors = JSON.parse(localStorage.getItem("recentColors") ?? "[]")

    colors = [color, ...colors.filter(c => c !== color)].slice(0, 8)

    localStorage.setItem("recentColors", JSON.stringify(colors))
}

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

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || 
          e.target.tagName === "TEXTAREA" ||
          e.target.isContentEditable) {
            return
          }
      
      e.preventDefault()
      if ((showRecurPopup === "Delete" || showRecurPopup === "Update") && e.key === "Escape") {setShowRecurPopup(""); return}
      if (showRecurPopup === "Delete" && e.key === "Enter") {handleSubmit("Delete"); return}
      if (showRecurPopup === "Update" && e.key === "Enter") {handleSubmit("Update"); return}
      if (isEdit && e.key === "Delete") {isRecurringEvent ? setShowRecurPopup("Delete") : handleSubmit("Delete"); return}
      if (e.key === "Delete" || e.key === "Escape") {onClose(); return}
      if (isEdit && e.key === "Enter") {isRecurringEvent ? setShowRecurPopup("Update") : handleSubmit("Update"); return}
      if (e.key === "Enter") {handleSubmit("Create"); return}

      if ((showRecurPopup === "Delete" || showRecurPopup === "Update") && e.key == "Tab") {
        setUpdateSeriesRule(updateSeriesRule === "This" ? "Following" : updateSeriesRule === "Following" ? "All" : "This")
        return
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {window.removeEventListener("keydown", onKeyDown)}
  })

  function handleSubmit(opp) {
    setShowRecurPopup("")

    addRecentColor(color)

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
      <img src={formAssets.cancelBtn} className="cancel-btn" onClick={onClose} />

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

        <div className="repeat-row">
          <img src={formAssets.icons.repeat} />
          <p>Repeats:</p>
          <div className="repeat-dropdown-container"
               onClick={() => setShowRecRuleDropdown(!showRecRuleDropdown)}>
            { showRecRuleDropdown ? <img src={formAssets.repeatDropdownOpen} /> : <img src={formAssets.repeatDropdownClose} /> }
            <div className="repeat-options">
              <div className="repeat-option"><p>{recRuleOptions[recRuleDropdown]}</p></div>
            </div>
            { showRecRuleDropdown && (
              <div className="repeat-options">
                <div className="repeat-option"><p></p></div>
                {Object.entries(recRuleOptions).filter(([key, value]) => key !== recRuleDropdown).map(([key, value]) => <div key={key} className="repeat-option-dropdown" onClick={() => setRecRuleDropdown(key)}><p>{value}</p></div>)}
              </div>
            ) }
          </div>
        </div> 

        { recRuleDropdown !== "NONE" &&
        <div className="ends-on-row">
          <p>Ends on</p>
          <div className="ends-on-container">
            <img src={formAssets.boxes.endsOn} />
            <IMaskInput mask="00/00/0000" placeholder="MM/DD/YYYY" 
                        blocks={{MM : {mask : IMask.MaskedRange, from : 1, to: 12}, 
                                DD : {mask : IMask.MaskedRange, from : 1, to : 31},
                                YYYY : {mask : IMask.MaskedRange, from : 1900, to : 2999}}}
                        value={recRuleEndDate} onAccept={(value) => setRecRuleEndDate(value)} />
          </div>
        </div>
        }
        { recRuleDropdown === "FREQ=WEEKLY;BYDAY" &&
          <div className="custom-day-btn-row">
            {["SU", "MO", "TU", "WE", "TH", "FR", "SA"].map((day) => 
              <div className="custom-day-btn" onClick={() => setRecRuleCustom(prev => prev.includes(day) ? 
                                                                              prev.filter((d) => d !== day) : [...prev, day])}>
                <img src={recRuleCustom.includes(day) ? formAssets.customDaysButtons.selected : formAssets.customDaysButtons.base} />
                <p>{day.slice(0, 1)}</p>
              </div>
            )}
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
              <p>{recentColors.length === 0 ? "No " : ""}Recents{recentColors.length > 0 ? ":" : ""}</p>
              <div className="color-btn-dropdown">
                {recentColors.map((btnColor) => (
                  <div className="color-btn-container" onClick={() => setColor(btnColor)}>
                    <div className="color-btn" style={{backgroundColor: btnColor}} />
                    { color === btnColor ? (<img src={formAssets.colorOptions.colorSelected} 
                                                className="color-btn-select" />) : 
                                          (<img src={formAssets.colorOptions.colorBtnOutline} 
                                                className="color-btn-outline" />)}
                  </div>
                ))}
                <div className="color-wheel-container" ref={wheelRef}>
                  <img src={formAssets.colorOptions.colorWheel}
                       className="color-wheel"
                       onClick={() => setWheelPickerOpen((v) => !v)}/>
                  <ColorPickerPopup open={wheelPickerOpen}
                                    color={wheelColor}
                                    anchorRef={wheelRef}
                                    onChange={(hex) => setWheelColor(hex)}
                                    onClose={() => {setWheelPickerOpen(false); setColor(wheelColor)}}/>
                </div>
              </div>
            </div>
          ) }
        </div>
        
        <div className="description-row">
          <img src={formAssets.icons.description} className="description-icon" />
          <div className="description-container">
            <img src={formAssets.descriptionTop} />
            <img src={formAssets.descriptionMiddle} style={{width: "100%", height: `${descriptionHeight}px`}} />
            <img src={formAssets.descriptionBottom} />
            <textarea className="description-box" placeholder="Add Description" value={description} onChange={(e) => setDescription(e.target.value)} spellCheck={false} />
          </div>
        </div>

        <div className="submit-row">
          { isEdit && (
            <div className="submit-container"
                 onClick={() => {isRecurringEvent ? setShowRecurPopup("Delete") : handleSubmit("Delete")}}>
              <img src={formAssets.deleteBtn} />
              <p>Delete {currentItem}</p>
            </div>
          ) }

          <div className="submit-container"
               onClick={() => {generateRecurrenceRule(); isEdit ? (isRecurringEvent && dayjs(existingEvent.startDateTime).format("MM/DD/YYYY") === date ? setShowRecurPopup("Update") : handleSubmit("Update")) : handleSubmit("Create")}}>
            <img src={formAssets.submitBtn} />
            <p>{ isEdit ? "Update" : "Create" } {currentItem}</p>
          </div>
        </div>
      
        { showRecurPopup !== "" && (
          <div className="recur-popup-cancel" onClick={() => setShowRecurPopup("")}>
            <div className="recur-popup" onClick={(e) => e.stopPropagation()}> 
              <img src={formAssets.recurringEventPopup.base} className="recur-popup-base" />
              <div className="recur-popup-content">
                <p>{showRecurPopup} Recurring Event</p>

                { existingEvent.recurrenceRule === recurrenceRule && (
                  <div className="recur-popup-row" onClick={() => setUpdateSeriesRule("This")}>
                    {/* <input type="radio" onChange={() => setUpdateSeriesRule("This")} checked={updateSeriesRule === "This"}/> */}
                    <div className="popup-radio">
                      <img src={formAssets.recurringEventPopup.radioButton} className="popup-radio-base" />
                      { updateSeriesRule === "This" && <img src={formAssets.recurringEventPopup.radioSelect} className="popup-radio-select" />}
                    </div>
                    <p>This event</p>
                  </div>
                )}

                <div className="recur-popup-row">
                  <div className="popup-radio" onClick={() => setUpdateSeriesRule("Following")}>
                    <img src={formAssets.recurringEventPopup.radioButton} className="popup-radio-base" />
                    { updateSeriesRule === "Following" && <img src={formAssets.recurringEventPopup.radioSelect} className="popup-radio-select" />}
                  </div>
                  <p>This and following events</p>
                </div>

                <div className="recur-popup-row">
                  <div className="popup-radio" onClick={() => setUpdateSeriesRule("All")}>
                    <img src={formAssets.recurringEventPopup.radioButton} className="popup-radio-base" />
                    { updateSeriesRule === "All" && <img src={formAssets.recurringEventPopup.radioSelect} className="popup-radio-select" />}
                  </div>
                  <p>All events</p>
                </div>
                
                <div className="recur-popup-submit-row">
                  <div className="submit-container" onClick={() => setShowRecurPopup("")}>
                    <img src={formAssets.recurringEventPopup.cancelButton} />
                    <p>Cancel</p>
                  </div>
                  <div className="submit-container" onClick={() => handleSubmit(showRecurPopup)}>
                    <img src={formAssets.recurringEventPopup.okButton} />
                    <p>Ok</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) }
      </div>
    </div>
  )
}