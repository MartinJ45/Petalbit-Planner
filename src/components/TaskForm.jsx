import { useState, useEffect } from "react";

export default function TaskForm({ onTaskCreate, onTaskUpdate, onTaskDelete, onClose, existingTask }) {
  const [taskTitle, setTaskTitle] = useState(existingTask ? existingTask.taskTitle : "")
  const [taskDescription, setTaskDescription] = useState(existingTask ? existingTask.taskDescription : "")
  const [taskReminder, setTaskReminder] = useState(existingTask ? existingTask.taskReminder : "")
  const [taskAlarm, setTaskAlarm] = useState(existingTask ? existingTask.taskAlarm : "")
  const [taskColor, setTaskColor] = useState(existingTask ? existingTask.taskColor : "")

  useEffect(() => {
    setTaskTitle(existingTask ? existingTask.taskTitle : "")
    setTaskDescription(existingTask ? existingTask.taskDescription : "")
    setTaskReminder(existingTask ? existingTask.taskReminder : "")
    setTaskAlarm(existingTask ? existingTask.taskAlarm : "")
    setTaskColor(existingTask ? existingTask.taskColor : "")
  }, [existingTask])

  // const [taskDate, setTaskDate] = useState("")

  const isEdit = !!existingTask

  function handleSubmit(opp) {
    if (!taskTitle.trim()) return 

    if (opp === "create") {
      onTaskCreate({taskTitle, taskDescription, taskReminder, taskAlarm, taskColor})
      setTaskTitle("")
      setTaskDescription("")
      setTaskReminder("")
      setTaskAlarm("")
      setTaskColor("")
    } else if (opp === "update") {
      onTaskUpdate({taskID: existingTask.taskID, taskTitle, taskDescription, taskReminder, taskAlarm, taskColor})
      onClose()
    } else if (opp === "delete") {
      onTaskDelete(existingTask.taskID)
      onClose()
    }
  }

  return (
    <div className="task-form">
      <div className="form-content">
        <div className="win-btn-row">
          <button className="win-btn" onClick={onClose}>x</button>
        </div>
        <input className="title-input" type="text" placeholder="Add Title" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
        <textarea placeholder="Add Description" value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} />
        {/* <input type="date" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} /> */}
        <div className="notif-btn-row">
          <button className="win-btn" onClick={() => setTaskReminder("10 minutes")}>10</button>
          <button className="win-btn" onClick={() => setTaskReminder("30 minutes")}>30</button>
          <button className="win-btn" onClick={() => setTaskReminder("1 hour")}>1</button>
          <button className="win-btn" onClick={() => setTaskReminder("")}>C</button>
        </div>
        <div className="notif-btn-row">
          <button className="win-btn" onClick={() => setTaskAlarm("10 minutes")}>10</button>
          <button className="win-btn" onClick={() => setTaskAlarm("30 minutes")}>30</button>
          <button className="win-btn" onClick={() => setTaskAlarm("1 hour")}>1</button>
          <button className="win-btn" onClick={() => setTaskAlarm("")}>C</button>
        </div>
        Color:
        <div className="color-btn-row">
          <button className="win-btn" onClick={() => setTaskColor("blue")}>B</button>
          <button className="win-btn" onClick={() => setTaskColor("red")}>R</button>
          <button className="win-btn" onClick={() => setTaskColor("green")}>G</button>
          <button className="win-btn" onClick={() => setTaskColor("yellow")}>Y</button>
          <button className="win-btn" onClick={() => setTaskColor("purple")}>P</button>
          <button className="win-btn" onClick={() => setTaskColor("")}>C</button>
        </div>
        <button className="edit-task-btn" onClick={() => isEdit ? handleSubmit("update") : handleSubmit("create")}>
          { isEdit ? "Update" : "Create" } Task
        </button>
        { isEdit && <button className="edit-task-btn" onClick={() => handleSubmit("delete")}>Delete Task</button> }
      </div>
    </div>
  )
}