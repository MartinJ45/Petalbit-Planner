export default function WinButtonRow() {
  return (
    <div className="win-btn-row">
      <button className="win-btn" onClick={() => window.planner.minimizeWindow()}>-</button>
      <button className="win-btn" onClick={() => window.planner.closeWindow()}>x</button>
    </div>
  )
}