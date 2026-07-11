import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function TaskList({ date, tasks, onItemExpand, onEventUpdate, onTaskComplete, className="" }) {
  if (!tasks) return null

  function handleTaskChange(task) {
    if (!!task.recurrenceRule && !task.parentEventID) {
      onTaskComplete({ eventID : task.eventID, completedDateTime : dayjs(date).hour(dayjs(task.startDateTime).hour()).minute(dayjs(task.startDateTime).minute()).toISOString() }, task.isComplete === 1 ? 0 : 1)
    } else {
      onEventUpdate({ ...task, isComplete: task.isComplete === 1 ? 0 : 1 })
    }
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div key={task.eventID} className={`task-item${className}`} 
             onClick={(e) => {e.stopPropagation(); onItemExpand && onItemExpand({ type: "Task", obj: {...task, startDateTime : dayjs(date).hour(dayjs(task.startDateTime).hour()).minute(dayjs(task.startDateTime).minute()).toISOString()} })}}>
          <input type="checkbox" checked={task.isComplete === 1} onChange={() => handleTaskChange(task)}
                 onClick={(e) => {e.stopPropagation()}} />
          <p>{task.title}</p>
        </div>
      ))}
    </div>
  )
}