import {useState, useCallback, useMemo} from "react"

import baseBase from "../assets/base/Base.png"

// sansan
import baseSansanTemp from "../assets/base/sansan/temp.png"

// Cursors
import basePencil from "../assets/base/Cursors/pencil.png"
import baseHand from "../assets/base/Cursors/hand.png"
import baseOpenHand from "../assets/base/Cursors/hand open.png"
import baseCloseHand from "../assets/base/Cursors/hand close.png"

// Daily View
import baseDailyViewBaseArt from "../assets/base/Daily View/base art.png"
import baseDailyViewSansan from "../assets/base/Daily View/sansan.png"

// Daily View/Header
import baseDailyViewHeaderDateLine from "../assets/base/Daily View/Header/date line.png"
import baseDailyViewLogo from "../assets/base/Daily View/Header/header.png"
import baseDailyViewHeaderNameLine from "../assets/base/Daily View/Header/name line.png"

// Daily View/Header/Header Buttons
import baseDailyViewHeaderButtonsBase from "../assets/base/Daily View/Header/Header Buttons/base.png"
import baseDailyViewHeaderButtonsNextWeek from "../assets/base/Daily View/Header/Header Buttons/next week.png"
import baseDailyViewHeaderButtonsPrevWeek from "../assets/base/Daily View/Header/Header Buttons/prev week.png"
import baseDailyViewHeaderButtonsToday from "../assets/base/Daily View/Header/Header Buttons/today.png"
import baseDailyViewHeaderButtonsWeekCalendar from "../assets/base/Daily View/Header/Header Buttons/week calendar.png"

// Daily View/Notes
import baseDailyViewNotesBase from "../assets/base/Daily View/Notes/base.png"
import baseDailyViewNotesScrollBar from "../assets/base/Daily View/Notes/scroll bar.png"
import baseDailyViewNotesScrollThumb from "../assets/base/Daily View/Notes/scroll thumb.png"

// Daily View/Schedule
import baseDailyViewScheduleFrame from "../assets/base/Daily View/Schedule/frame.png"
import baseDailyViewScheduleScrollThumb from "../assets/base/Daily View/Schedule/scroll thumb.png"
import baseDailyViewScheduleTimeline from "../assets/base/Daily View/Schedule/timeline.png"
import baseDailyViewScheduleTimeblock from "../assets/base/Daily View/Schedule/timeblock.png"

// Daily View/Schedule/All Day Events
import baseDailyViewScheduleAllDayEvents1Event from "../assets/base/Daily View/Schedule/All Day Events/1 event.png"
import baseDailyViewScheduleAllDayEvents2Events from "../assets/base/Daily View/Schedule/All Day Events/2 events.png"
import baseDailyViewScheduleAllDayEvents3Events from "../assets/base/Daily View/Schedule/All Day Events/3 events.png"
import baseDailyViewScheduleAllDayEventsScrollBar from "../assets/base/Daily View/Schedule/All Day Events/scroll bar.png"
import baseDailyViewScheduleAllDayEventsScrollThumb from "../assets/base/Daily View/Schedule/All Day Events/scroll thumb.png"

// Daily View/Schedule/Event
import baseDailyViewScheduleEventEvent15 from "../assets/base/Daily View/Schedule/Event/event 15.png"
import baseDailyViewScheduleEventEventBottom from "../assets/base/Daily View/Schedule/Event/event bottom.png"
import baseDailyViewScheduleEventEventMiddle from "../assets/base/Daily View/Schedule/Event/event middle.png"
import baseDailyViewScheduleEventEventTop from "../assets/base/Daily View/Schedule/Event/event top.png"
import baseDailyViewScheduleEventTaskDropdownCircle from "../assets/base/Daily View/Schedule/Event/task dropdown circle.png"
import baseDailyViewScheduleEventTaskDropdownComplete from "../assets/base/Daily View/Schedule/Event/task dropdown complete.png"
import baseDailyViewScheduleEventTaskDropdown from "../assets/base/Daily View/Schedule/Event/task dropdown.png"
import baseDailyViewScheduleEventTask from "../assets/base/Daily View/Schedule/Event/task.png"
import baseDailyViewScheduleEventTaskLabelOpen from "../assets/base/Daily View/Schedule/Event/task label open.png"
import baseDailyViewScheduleEventTaskLabelClose from "../assets/base/Daily View/Schedule/Event/task label close.png"

// Daily View/Todo
import baseDailyViewTodoAddTaskBtn from "../assets/base/Daily View/Todo/add task btn.png"
import baseDailyViewTodoBase from "../assets/base/Daily View/Todo/base.png"
import baseDailyViewTodoScrollBar from "../assets/base/Daily View/Todo/scroll bar.png"
import baseDailyViewTodoScrollThumb from "../assets/base/Daily View/Todo/scroll thumb.png"
import baseDailyViewTodoTaskCircle from "../assets/base/Daily View/Todo/task circle.png"
import baseDailyViewTodoTaskColor from "../assets/base/Daily View/Todo/task color.png"
import baseDailyViewTodoTaskComplete from "../assets/base/Daily View/Todo/task complete.png"
import baseDailyViewTodoTaskCrossOff from "../assets/base/Daily View/Todo/task cross off.png"

// Event Details
import baseEventDetailsBase from "../assets/base/Event Details/base.png"
import baseEventDetailsCancelBtn from "../assets/base/Event Details/cancel btn.png"
import baseEventDetailsDescriptionBottom from "../assets/base/Event Details/description bottom.png"
import baseEventDetailsDescriptionMiddle from "../assets/base/Event Details/description middle.png"
import baseEventDetailsDescriptionTop from "../assets/base/Event Details/description top.png"
import baseEventDetailsRepeatDropdownClose from "../assets/base/Event Details/repeat dropdown close.png"
import baseEventDetailsRepeatDropdownOpen from "../assets/base/Event Details/repeat dropdown open.png"
import baseEventDetailsSubmitBtn from "../assets/base/Event Details/submit btn.png"
import baseEventDetailsDeleteBtn from "../assets/base/Event Details/delete btn.png"

// Event Details/Boxes
import baseEventDetailsBoxesCheckbox from "../assets/base/Event Details/Boxes/checkbox.png"
import baseEventDetailsBoxesDate from "../assets/base/Event Details/Boxes/date.png"
import baseEventDetailsBoxesEndsOn from "../assets/base/Event Details/Boxes/ends on.png"
import baseEventDetailsBoxesLocation from "../assets/base/Event Details/Boxes/location.png"
import baseEventDetailsBoxesNotif from "../assets/base/Event Details/Boxes/notif.png"
import baseEventDetailsBoxesTime from "../assets/base/Event Details/Boxes/time.png"
import baseEventDetailsBoxesTitle from "../assets/base/Event Details/Boxes/title.png"

// Event Details/Color Options
import baseEventDetailsColorOptionsColorAddBtn from "../assets/base/Event Details/Color Options/color add btn.png"
import baseEventDetailsColorOptionsColorBox from "../assets/base/Event Details/Color Options/color box.png"
import baseEventDetailsColorOptionsColorBtn from "../assets/base/Event Details/Color Options/color btn.png"
import baseEventDetailsColorOptionsColorSelected from "../assets/base/Event Details/Color Options/color selected.png"
import baseEventDetailsColorOptionsColorWheel from "../assets/base/Event Details/Color Options/color wheel.png"
import baseEventDetailsColorOptionsColorBtnOutline from "../assets/base/Event Details/Color Options/color btn outline.png"
import baseEventDetailsColorOptionsDropdownBox from "../assets/base/Event Details/Color Options/dropdown box.png"
import baseEventDetailsColorOptionsDropdownClose from "../assets/base/Event Details/Color Options/dropdown close.png"
import baseEventDetailsColorOptionsDropdownOpen from "../assets/base/Event Details/Color Options/dropdown open.png"

// Event Details/Custom Days Buttons
import baseEventDetailsCustomDaysButtonsBase from "../assets/base/Event Details/Custom Days Buttons/base.png"
import baseEventDetailsCustomDaysButtonsSelected from "../assets/base/Event Details/Custom Days Buttons/selected.png"

// Event Details/Icons
import baseEventDetailsIconsColorPicker from "../assets/base/Event Details/Icons/color picker.png"
import baseEventDetailsIconsDate from "../assets/base/Event Details/Icons/date.png"
import baseEventDetailsIconsDescription from "../assets/base/Event Details/Icons/description.png"
import baseEventDetailsIconsLocation from "../assets/base/Event Details/Icons/location.png"
import baseEventDetailsIconsNotif from "../assets/base/Event Details/Icons/notif.png"
import baseEventDetailsIconsRepeat from "../assets/base/Event Details/Icons/repeat.png"
import baseEventDetailsIconsTime from "../assets/base/Event Details/Icons/time.png"
import baseEventDetailsIconsCheck from "../assets/base/Event Details/Icons/check.png"

// Event Details/Recurring Event Popup
import baseEventDetailsRecurringEventPopupBase from "../assets/base/Event Details/Recurring Event Popup/base.png"
import baseEventDetailsRecurringEventPopupCancelButton from "../assets/base/Event Details/Recurring Event Popup/cancel button.png"
import baseEventDetailsRecurringEventPopupOkButton from "../assets/base/Event Details/Recurring Event Popup/ok button.png"
import baseEventDetailsRecurringEventPopupRadioButton from "../assets/base/Event Details/Recurring Event Popup/radio button.png"
import baseEventDetailsRecurringEventPopupRadioSelect from "../assets/base/Event Details/Recurring Event Popup/radio select.png"

// Task Details
import baseTaskDetailsBase from "../assets/base/Task Details/base.png"
import baseTaskDetailsCancelBtn from "../assets/base/Task Details/cancel btn.png"
import baseTaskDetailsDescriptionBottom from "../assets/base/Task Details/description bottom.png"
import baseTaskDetailsDescriptionMiddle from "../assets/base/Task Details/description middle.png"
import baseTaskDetailsDescriptionTop from "../assets/base/Task Details/description top.png"
import baseTaskDetailsRepeatDropdownClose from "../assets/base/Task Details/repeat dropdown close.png"
import baseTaskDetailsRepeatDropdownOpen from "../assets/base/Task Details/repeat dropdown open.png"
import baseTaskDetailsSubmitBtn from "../assets/base/Task Details/submit btn.png"
import baseTaskDetailsDeleteBtn from "../assets/base/Task Details/delete btn.png"

// Task Details/Boxes
import baseTaskDetailsBoxesCheckbox from "../assets/base/Task Details/Boxes/checkbox.png"
import baseTaskDetailsBoxesDate from "../assets/base/Task Details/Boxes/date.png"
import baseTaskDetailsBoxesEndsOn from "../assets/base/Task Details/Boxes/ends on.png"
import baseTaskDetailsBoxesLocation from "../assets/base/Task Details/Boxes/location.png"
import baseTaskDetailsBoxesNotif from "../assets/base/Task Details/Boxes/notif.png"
import baseTaskDetailsBoxesTime from "../assets/base/Task Details/Boxes/time.png"
import baseTaskDetailsBoxesTitle from "../assets/base/Task Details/Boxes/title.png"

// Task Details/Color Options
import baseTaskDetailsColorOptionsColorAddBtn from "../assets/base/Task Details/Color Options/color add btn.png"
import baseTaskDetailsColorOptionsColorBox from "../assets/base/Task Details/Color Options/color box.png"
import baseTaskDetailsColorOptionsColorSelected from "../assets/base/Task Details/Color Options/color selected.png"
import baseTaskDetailsColorOptionsColorWheel from "../assets/base/Task Details/Color Options/color wheel.png"
import baseTaskDetailsColorOptionsColorBtnOutline from "../assets/base/Task Details/Color Options/color btn outline.png"
import baseTaskDetailsColorOptionsDropdownBox from "../assets/base/Task Details/Color Options/dropdown box.png"
import baseTaskDetailsColorOptionsDropdownClose from "../assets/base/Task Details/Color Options/dropdown close.png"
import baseTaskDetailsColorOptionsDropdownOpen from "../assets/base/Task Details/Color Options/dropdown open.png"

// Task Details/Custom Days Buttons
import baseTaskDetailsCustomDaysButtonsBase from "../assets/base/Task Details/Custom Days Buttons/base.png"
import baseTaskDetailsCustomDaysButtonsSelected from "../assets/base/Task Details/Custom Days Buttons/selected.png"

// Task Details/Icons
import baseTaskDetailsIconsClock from "../assets/base/Task Details/Icons/clock.png"
import baseTaskDetailsIconsColorPicker from "../assets/base/Task Details/Icons/color picker.png"
import baseTaskDetailsIconsDate from "../assets/base/Task Details/Icons/date.png"
import baseTaskDetailsIconsDescription from "../assets/base/Task Details/Icons/description.png"
import baseTaskDetailsIconsLocation from "../assets/base/Task Details/Icons/location.png"
import baseTaskDetailsIconsNotif from "../assets/base/Task Details/Icons/notif.png"
import baseTaskDetailsIconsRepeat from "../assets/base/Task Details/Icons/repeat.png"
import baseTaskDetailsIconsCheck from "../assets/base/Task Details/Icons/check.png"

// Task Details/Recurring Event Popup
import baseTaskDetailsRecurringEventPopupBase from "../assets/base/Task Details/Recurring Event Popup/base.png"
import baseTaskDetailsRecurringEventPopupCancelButton from "../assets/base/Task Details/Recurring Event Popup/cancel button.png"
import baseTaskDetailsRecurringEventPopupOkButton from "../assets/base/Task Details/Recurring Event Popup/ok button.png"
import baseTaskDetailsRecurringEventPopupRadioButton from "../assets/base/Task Details/Recurring Event Popup/radio button.png"
import baseTaskDetailsRecurringEventPopupRadioSelect from "../assets/base/Task Details/Recurring Event Popup/radio select.png"

// Weekly View
import baseWeeklyViewCreateButtonDropdown from "../assets/base/Weekly View/create button dropdown.png"
import baseWeeklyViewCreateButton from "../assets/base/Weekly View/create button.png"
import baseWeeklyViewFrame from "../assets/base/Weekly View/frame.png"
import baseWeeklyViewDayHeaderToday from "../assets/base/Weekly View/day header today.png"
import baseWeeklyViewMonthCalendar from "../assets/base/Weekly View/month calendar.png"
import baseWeeklyViewMonthCalendarToday from "../assets/base/Weekly View/month day today.png"
import baseWeeklyViewTaskCircle from "../assets/base/Weekly View/task circle.png"
import baseWeeklyViewTimeline from "../assets/base/Weekly View/timeline.png"
import baseWeeklyViewWeekHeader1Task from "../assets/base/Weekly View/week header 1 task.png"
import baseWeeklyViewWeekHeader2Tasks from "../assets/base/Weekly View/week header 2 tasks.png"
import baseWeeklyViewWeekHeader3Tasks from "../assets/base/Weekly View/week header 3 tasks.png"
import baseWeeklyViewTimeblock from "../assets/base/Weekly View/timeblock.png"
import baseWeeklyViewTimeblockSmall from "../assets/base/Weekly View/timeblock small.png"

// Weekly View/Event
import baseWeeklyViewEventEvent15 from "../assets/base/Weekly View/Event/event 15.png"
import baseWeeklyViewEventEventBottom from "../assets/base/Weekly View/Event/event bottom.png"
import baseWeeklyViewEventEventMiddle from "../assets/base/Weekly View/Event/event middle.png"
import baseWeeklyViewEventEventTop from "../assets/base/Weekly View/Event/event top.png"
import baseWeeklyViewEventTaskDropdown from "../assets/base/Weekly View/Event/task dropdown.png"
import baseWeeklyViewEventTask from "../assets/base/Weekly View/Event/task.png"

// Weekly View/Header
import baseWeeklyViewLogo from "../assets/base/Weekly View/Header/header.png"
import baseWeeklyViewHeaderMonthLine from "../assets/base/Weekly View/Header/month line.png"
import baseWeeklyViewHeaderNextWeekBtn from "../assets/base/Weekly View/Header/next week btn.png"
import baseWeeklyViewHeaderPrevWeekBtn from "../assets/base/Weekly View/Header/prev week btn.png"
import baseWeeklyViewHeaderTodayBtn from "../assets/base/Weekly View/Header/today btn.png"

// Weekly View/Upcoming Tasks
import baseWeeklyViewUpcomingTasksBase from "../assets/base/Weekly View/Upcoming Tasks/base.png"
import baseWeeklyViewUpcomingTasksScrollBar from "../assets/base/Weekly View/Upcoming Tasks/scroll bar.png"
import baseWeeklyViewUpcomingTasksScrollThumb from "../assets/base/Weekly View/Upcoming Tasks/scroll thumb.png"
import baseWeeklyViewUpcomingTasksTaskColor from "../assets/base/Weekly View/Upcoming Tasks/task color.png"

// Window Buttons
import baseWindowButtonsClose from "../assets/base/Window Buttons/close.png"
import baseWindowButtonsFullscreen from "../assets/base/Window Buttons/fullscreen.png"
import baseWindowButtonsMinimize from "../assets/base/Window Buttons/minimize.png"
import baseWindowButtonsOptions from "../assets/base/Window Buttons/options.png"

const ASSETS = {
  base: {
    base: baseBase,

    sansan: {
      temp: baseSansanTemp,
    },

    cursors: {
      pencil: basePencil,
      hand: baseHand,
      openHand: baseOpenHand,
      closeHand: baseCloseHand,
    },

    dailyView: {
      baseArt: baseDailyViewBaseArt,
      sansan: baseDailyViewSansan,

      header: {
        dateLine: baseDailyViewHeaderDateLine,
        logo: baseDailyViewLogo,
        nameLine: baseDailyViewHeaderNameLine,

        headerButtons: {
          base: baseDailyViewHeaderButtonsBase,
          nextWeek: baseDailyViewHeaderButtonsNextWeek,
          prevWeek: baseDailyViewHeaderButtonsPrevWeek,
          today: baseDailyViewHeaderButtonsToday,
          weekCalendar: baseDailyViewHeaderButtonsWeekCalendar,
        },
      },

      notes: {
        base: baseDailyViewNotesBase,
        scrollbar: baseDailyViewNotesScrollBar,
        scrollThumb: baseDailyViewNotesScrollThumb,
      },

      schedule: {
        frame: baseDailyViewScheduleFrame,
        scrollThumb: baseDailyViewScheduleScrollThumb,
        timeline: baseDailyViewScheduleTimeline,
        timeblock: baseDailyViewScheduleTimeblock,

        allDayEvents: {
          oneEvent: baseDailyViewScheduleAllDayEvents1Event,
          twoEvents: baseDailyViewScheduleAllDayEvents2Events,
          threeEvents: baseDailyViewScheduleAllDayEvents3Events,
          scrollbar: baseDailyViewScheduleAllDayEventsScrollBar,
          scrollThumb: baseDailyViewScheduleAllDayEventsScrollThumb,
        },

        event: {
          event15: baseDailyViewScheduleEventEvent15,
          eventBottom: baseDailyViewScheduleEventEventBottom,
          eventMiddle: baseDailyViewScheduleEventEventMiddle,
          eventTop: baseDailyViewScheduleEventEventTop,
          taskDropdownCircle: baseDailyViewScheduleEventTaskDropdownCircle,
          taskDropdownComplete: baseDailyViewScheduleEventTaskDropdownComplete,
          taskDropdown: baseDailyViewScheduleEventTaskDropdown,
          task: baseDailyViewScheduleEventTask,
          taskLabelOpen: baseDailyViewScheduleEventTaskLabelOpen,
          taskLabelClose: baseDailyViewScheduleEventTaskLabelClose,
        },
      },

      todo: {
        addTaskBtn: baseDailyViewTodoAddTaskBtn,
        base: baseDailyViewTodoBase,
        scrollbar: baseDailyViewTodoScrollBar,
        scrollThumb: baseDailyViewTodoScrollThumb,
        taskCircle: baseDailyViewTodoTaskCircle,
        taskColor: baseDailyViewTodoTaskColor,
        taskComplete: baseDailyViewTodoTaskComplete,
        taskCrossOff: baseDailyViewTodoTaskCrossOff,
      },
    },

    eventDetails: {
      base: baseEventDetailsBase,
      cancelBtn: baseEventDetailsCancelBtn,
      descriptionBottom: baseEventDetailsDescriptionBottom,
      descriptionMiddle: baseEventDetailsDescriptionMiddle,
      descriptionTop: baseEventDetailsDescriptionTop,
      repeatDropdownClose: baseEventDetailsRepeatDropdownClose,
      repeatDropdownOpen: baseEventDetailsRepeatDropdownOpen,
      submitBtn: baseEventDetailsSubmitBtn,
      deleteBtn: baseEventDetailsDeleteBtn,

      boxes: {
        checkbox: baseEventDetailsBoxesCheckbox,
        date: baseEventDetailsBoxesDate,
        endsOn: baseEventDetailsBoxesEndsOn,
        location: baseEventDetailsBoxesLocation,
        notif: baseEventDetailsBoxesNotif,
        time: baseEventDetailsBoxesTime,
        title: baseEventDetailsBoxesTitle,
      },

      colorOptions: {
        colorAddBtn: baseEventDetailsColorOptionsColorAddBtn,
        colorBox: baseEventDetailsColorOptionsColorBox,
        colorBtn: baseEventDetailsColorOptionsColorBtn,
        colorSelected: baseEventDetailsColorOptionsColorSelected,
        colorWheel: baseEventDetailsColorOptionsColorWheel,
        colorBtnOutline: baseEventDetailsColorOptionsColorBtnOutline,
        dropdownBox: baseEventDetailsColorOptionsDropdownBox,
        dropdownClose: baseEventDetailsColorOptionsDropdownClose,
        dropdownOpen: baseEventDetailsColorOptionsDropdownOpen,
      },

      customDaysButtons: {
        base: baseEventDetailsCustomDaysButtonsBase,
        selected: baseEventDetailsCustomDaysButtonsSelected,
      },

      icons: {
        colorPicker: baseEventDetailsIconsColorPicker,
        date: baseEventDetailsIconsDate,
        description: baseEventDetailsIconsDescription,
        location: baseEventDetailsIconsLocation,
        notif: baseEventDetailsIconsNotif,
        repeat: baseEventDetailsIconsRepeat,
        time: baseEventDetailsIconsTime,
        check: baseEventDetailsIconsCheck,
      },

      recurringEventPopup: {
        base: baseEventDetailsRecurringEventPopupBase,
        cancelButton: baseEventDetailsRecurringEventPopupCancelButton,
        okButton: baseEventDetailsRecurringEventPopupOkButton,
        radioButton: baseEventDetailsRecurringEventPopupRadioButton,
        radioSelect: baseEventDetailsRecurringEventPopupRadioSelect,
      },
    },

    taskDetails: {
      base: baseTaskDetailsBase,
      cancelBtn: baseTaskDetailsCancelBtn,
      descriptionBottom: baseTaskDetailsDescriptionBottom,
      descriptionMiddle: baseTaskDetailsDescriptionMiddle,
      descriptionTop: baseTaskDetailsDescriptionTop,
      repeatDropdownClose: baseTaskDetailsRepeatDropdownClose,
      repeatDropdownOpen: baseTaskDetailsRepeatDropdownOpen,
      submitBtn: baseTaskDetailsSubmitBtn,
      deleteBtn: baseTaskDetailsDeleteBtn,

      boxes: {
        checkbox: baseTaskDetailsBoxesCheckbox,
        date: baseTaskDetailsBoxesDate,
        endsOn: baseTaskDetailsBoxesEndsOn,
        location: baseTaskDetailsBoxesLocation,
        notif: baseTaskDetailsBoxesNotif,
        time: baseTaskDetailsBoxesTime,
        title: baseTaskDetailsBoxesTitle,
      },

      colorOptions: {
        colorAddBtn: baseTaskDetailsColorOptionsColorAddBtn,
        colorBox: baseTaskDetailsColorOptionsColorBox,
        colorBtn: baseEventDetailsColorOptionsColorBtn,
        colorSelected: baseTaskDetailsColorOptionsColorSelected,
        colorWheel: baseTaskDetailsColorOptionsColorWheel,
        colorBtnOutline: baseTaskDetailsColorOptionsColorBtnOutline,
        dropdownBox: baseTaskDetailsColorOptionsDropdownBox,
        dropdownClose: baseTaskDetailsColorOptionsDropdownClose,
        dropdownOpen: baseTaskDetailsColorOptionsDropdownOpen,
      },

      customDaysButtons: {
        base: baseTaskDetailsCustomDaysButtonsBase,
        selected: baseTaskDetailsCustomDaysButtonsSelected,
      },

      icons: {
        time: baseTaskDetailsIconsClock,
        colorPicker: baseTaskDetailsIconsColorPicker,
        date: baseTaskDetailsIconsDate,
        description: baseTaskDetailsIconsDescription,
        location: baseTaskDetailsIconsLocation,
        notif: baseTaskDetailsIconsNotif,
        repeat: baseTaskDetailsIconsRepeat,
        check: baseTaskDetailsIconsCheck,
      },

      recurringEventPopup: {
        base: baseTaskDetailsRecurringEventPopupBase,
        cancelButton: baseTaskDetailsRecurringEventPopupCancelButton,
        okButton: baseTaskDetailsRecurringEventPopupOkButton,
        radioButton: baseTaskDetailsRecurringEventPopupRadioButton,
        radioSelect: baseTaskDetailsRecurringEventPopupRadioSelect,
      },
    },

    weeklyView: {
      createButtonDropdown: baseWeeklyViewCreateButtonDropdown,
      createButton: baseWeeklyViewCreateButton,
      dayHeaderToday: baseWeeklyViewDayHeaderToday,
      frame: baseWeeklyViewFrame,
      monthCalendar: baseWeeklyViewMonthCalendar,
      monthCalendarToday: baseWeeklyViewMonthCalendarToday,
      taskCircle: baseWeeklyViewTaskCircle,
      timeline: baseWeeklyViewTimeline,
      weekHeader1Task: baseWeeklyViewWeekHeader1Task,
      weekHeader2Tasks: baseWeeklyViewWeekHeader2Tasks,
      weekHeader3Tasks: baseWeeklyViewWeekHeader3Tasks,
      timeblock: baseWeeklyViewTimeblock,
      timeblockSmall: baseWeeklyViewTimeblockSmall,

      event: {
        event15: baseWeeklyViewEventEvent15,
        eventBottom: baseWeeklyViewEventEventBottom,
        eventMiddle: baseWeeklyViewEventEventMiddle,
        eventTop: baseWeeklyViewEventEventTop,
        taskDropdown: baseWeeklyViewEventTaskDropdown,
        task: baseWeeklyViewEventTask,
      },

      header: {
        logo: baseWeeklyViewLogo,
        monthLine: baseWeeklyViewHeaderMonthLine,
        nextWeekBtn: baseWeeklyViewHeaderNextWeekBtn,
        prevWeekBtn: baseWeeklyViewHeaderPrevWeekBtn,
        todayBtn: baseWeeklyViewHeaderTodayBtn,
      },

      upcomingTasks: {
        base: baseWeeklyViewUpcomingTasksBase,
        scrollbar: baseWeeklyViewUpcomingTasksScrollBar,
        scrollThumb: baseWeeklyViewUpcomingTasksScrollThumb,
        taskColor: baseWeeklyViewUpcomingTasksTaskColor,
      },
    },

    windowButtons: {
      close: baseWindowButtonsClose,
      fullscreen: baseWindowButtonsFullscreen,
      minimize: baseWindowButtonsMinimize,
      options: baseWindowButtonsOptions,
    },
  },
}

const STORAGE_KEY = "plannerTheme"

function getStoredTheme() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored === "base") return stored
    } catch {
        //
    }
    return "base"
}

export default function useTheme() {
    const [theme, setTheme] = useState(getStoredTheme)

    const toggleTheme = useCallback(() => {
        setTheme((prev) => {
            const next = prev === "base" ? "base" : "base"
            try {
                localStorage.setItem(STORAGE_KEY, next)
            } catch {
                //
            }
            window.planner.setTheme(next)
            return next
        })
    }, [])

    const assets = useMemo(() => ASSETS[theme], [theme])

    return {theme, toggleTheme, assets}
}