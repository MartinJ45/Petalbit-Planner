export default function TaskList({ tasks, onItemExpand, onEventUpdate, className="" }) {
  if (!tasks) return null

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div key={task.eventID} className={`task-item${className}`} onClick={() => onItemExpand && onItemExpand({ type: "Task", obj: task })}>
          <input type="checkbox" checked={task.isComplete === 1} onChange={() => onEventUpdate({ ...task, isComplete: task.isComplete === 1 ? 0 : 1 })}
                 onClick={(e) => e.stopPropagation()} />
          <p>{task.title}</p>
        </div>
      ))}
    </div>
  )
}