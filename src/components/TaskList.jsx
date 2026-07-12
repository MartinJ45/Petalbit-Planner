import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function TaskList({ date, tasks, actions, onItemExpand, className="" }) {
  if (!tasks) return null

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div key={task.eventID} className={`task-item${className}`} 
             onClick={(e) => {e.stopPropagation(); onItemExpand && onItemExpand({ type: "Task", obj: {...task, startDateTime : dayjs(date).hour(dayjs(task.startDateTime).hour()).minute(dayjs(task.startDateTime).minute()).toISOString()} })}}>
          <input type="checkbox" checked={task.isComplete === 1} onChange={() => actions.handleTaskChange(task, date)}
                 onClick={(e) => {e.stopPropagation()}} />
          <p>{task.title}</p>
        </div>
      ))}
    </div>
  )
}