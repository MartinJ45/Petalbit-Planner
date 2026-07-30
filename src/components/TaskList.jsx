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
            {className === "-big" ? <img src={assets.dailyView.todo.taskCircle} /> : <img src={assets.weeklyView.taskCircle} />}
            { task.isComplete === 1 && (
              <div>
                <div className="task-complete" style={{backgroundColor: task.color}}/>
                <div className="task-cross-off" 
                     style={{backgroundColor: task.color, transform: `scaleX(${className === "big" ? 42 : 18})`}} />
              </div>
            ) }
          </div>
          <p style={task.isComplete === 1 ? {color: "#905c7d"} : {}}>{task.title}</p>
        </div>
      ))}
    </div>
  )
}