const cron = require("node-cron")
const dayjs = require("dayjs")
const {Notification} = require("electron")
const { getUpcomingEventNotifications } = require("../src/db/events")

function initNotifications() {
    cron.schedule('* * * * *', () => {
        const now = dayjs()
        const upcomingNotifs = getUpcomingEventNotifications(now.format("YYYY-MM-DD"))

        for (const event of upcomingNotifs) {
            const eventTimeStamp = dayjs(`${event.eventDate} ${event.eventStartTime}`)
            const minutesLeft = eventTimeStamp.diff(now, "minute")

            if (minutesLeft === parseInt(event.eventReminder)) {
                new Notification({
                    title: event.eventTitle,
                    body: `Starting in ${event.eventReminder} minutes`
                }).show()
            }
        }
    })
}

module.exports = { initNotifications }