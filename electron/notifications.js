const cron = require("node-cron")
const dayjs = require("dayjs")
const utc = require("dayjs/plugin/utc")
const timezone = require("dayjs/plugin/timezone")
const {Notification} = require("electron")
const { getUpcomingEventNotifications } = require("../src/db/events")

dayjs.extend(utc)
dayjs.extend(timezone)

function initNotifications() {
    cron.schedule('* * * * *', () => {
        const now = dayjs()
        const upcomingNotifs = getUpcomingEventNotifications(now.utc().toISOString())

        for (const event of upcomingNotifs) {
            const minutesLeft = dayjs(event.startDateTime).diff(now, "minute") + 1

            if (minutesLeft === event.reminderMinutes) {
                new Notification({
                    title: event.eventTitle,
                    body: `Starting in ${event.reminderMinutes} minutes`
                }).show()
            }
        }
    })
}

module.exports = { initNotifications }