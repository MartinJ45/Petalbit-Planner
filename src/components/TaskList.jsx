import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function TaskList({ date, tasks, actions, assets, onItemExpand, className="" }) {
  if (!tasks) return null

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div key={task.eventID} className={`task-item${className}`} 
             onClick={(e) => {e.stopPropagation(); onItemExpand && onItemExpand({ type: "Task", obj: {...task, startDateTime : dayjs(date).hour(dayjs(task.startDateTime).hour()).minute(dayjs(task.startDateTime).minute()).toISOString()} })}}>
          <div className="task-color" style={{backgroundColor: task.color}} />
          <div className="task-circle" onClick={(e) => {e.stopPropagation(); actions.handleTaskChange(task, date)}}>
            <img src={assets.dailyView.todo.taskCircle} />
            { task.isComplete === 1 && (
              <div>
                <div className="task-complete" style={{backgroundColor: task.color}}/>
                <div className="task-cross-off" style={{backgroundColor: task.color}} />
              </div>
            ) }
          </div>
          {/* <input type="checkbox" checked={task.isComplete === 1} onChange={() => actions.handleTaskChange(task, date)}
                 onClick={(e) => {e.stopPropagation()}} /> */}
          <p style={task.isComplete === 1 ? {color: "#905c7d"} : {}}>{task.title}</p>
        </div>
      ))}
    </div>
  )
}