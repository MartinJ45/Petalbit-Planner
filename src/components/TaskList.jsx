export default function TaskList({ tasks, onItemExpand, onTaskUpdate, className="" }) {
  if (!tasks) return null

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <div key={task.taskID} className={`task-item${className}`} onClick={() => onItemExpand && onItemExpand({ type: "task", obj: task })}>
          <input type="checkbox" checked={task.taskIsDone === 1} onChange={() => onTaskUpdate({ ...task, taskIsDone: task.taskIsDone === 1 ? 0 : 1 })}
                 onClick={(e) => e.stopPropagation()} />
          <p>{task.taskTitle}</p>
        </div>
      ))}
    </div>
  )
}