import { useEffect, useRef } from "react"

export default function Scrollbar({ ref, thumbY, setThumbY, maxThumbTravel, barSprite, thumbSprite, className="", style=null} ) {
  const scrollbarRef = useRef(null)
  const dragging = useRef(false)
  const dragOffset = useRef(0)

  useEffect(() => {
    function onMove(e) {
      if (!dragging.current) return
      const bar = scrollbarRef.current
      if (!bar) return
      const rect = bar.getBoundingClientRect()

      let y = e.clientY - rect.top - dragOffset.current
      y = Math.max(0, Math.min(y, maxThumbTravel)) // clamp both ends
      setThumbY(y)

      const elem = ref.current
      const percent = y / maxThumbTravel
      elem.scrollTop = percent * (elem.scrollHeight - elem.clientHeight)
    }

    function stopDrag() {
      dragging.current = false
      document.body.classList.remove("dragging")
    }

    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", stopDrag)
    window.addEventListener("blur", stopDrag)

    return () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", stopDrag)
      window.removeEventListener("blur", stopDrag)
    }
  }, [])

  function handleTrackClick(e) {
    if (e.target.classList.contains("thumb")) {
      return
    }
    const bar = e.currentTarget
    const rect = bar.getBoundingClientRect()

    let y = e.clientY - rect.top
    y = Math.max(0, Math.min(y, maxThumbTravel))
    setThumbY(y)

    const elem = ref.current
    elem.scrollTop = (y / maxThumbTravel) * (elem.scrollHeight - elem.clientHeight)
  }

  function startDragging(e) {
    dragging.current = true
    document.body.classList.add("dragging")

    e.preventDefault()
    e.stopPropagation()

    const thumbRect = e.currentTarget.getBoundingClientRect()
    dragOffset.current = e.clientY - thumbRect.top
  }

  return (
    <div className={`scrollbar ${className}`} style={style} onMouseDown={handleTrackClick} ref={scrollbarRef}>
      <img src={barSprite} draggable={false} />
      <img src={thumbSprite} className="thumb" 
          style={{transform: `translateY(${thumbY}px)`}} draggable={false}
          onMouseDown={startDragging}/>
    </div>
  )
}