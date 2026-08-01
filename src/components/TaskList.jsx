import dayjs from "dayjs"
import timezone from "dayjs/plugin/timezone"

dayjs.extend(timezone)

export default function TaskList({ date, tasks, actions, assets, onItemExpand, className="" }) {
  if (!tasks) return null

  return (
    <div className={`task-list${className}`}>
      {tasks.map((task) => (
        <div key={task.eventID} className={`task-item${className}`} 
             onClick={(e) => {e.stopPropagation(); onItemExpand && onItemExpand({ type: "Task", obj: {...task, startDateTime : dayjs(date).hour(dayjs(task.startDateTime).hour()).minute(dayjs(task.startDateTime).minute()).toISOString()} })}}>
          <div className="task-indicator">
            <div className="task-color" style={{backgroundColor: task.color}} />
            <div className="task-circle" onClick={(e) => {e.stopPropagation(); actions.handleTaskChange(task, date)}}>
              {className === "-big" ? <img src={assets.dailyView.todo.taskCircle} /> : <img src={assets.weeklyView.taskCircle} />}
              { task.isComplete === 1 && (
                <div>
                  <div className="task-complete" style={{backgroundColor: task.color}}/>
                  <div className="task-cross-off" 
                      style={{backgroundColor: task.color, width: `${className === "-big" ? 124 : 50}px`}} />
                </div>
              ) }
            </div>
          </div>
          <p className={`task-title${className}`} style={task.isComplete === 1 && className === "-big" ? {color: "#905c7d"} 
                                                         : task.isComplete === 1 ? {color: "#91a288"} : {}}>
            {task.title}
          </p>
        </div>
      ))}
    </div>
  )
}