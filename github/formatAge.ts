const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * How long ago something happened, as shown next to an issue: "just now", "5 minutes ago", "3 hours ago", "3 days ago", "2 weeks ago", "2 months ago", "1 year ago".
 *
 * Rules:
 * - Less than a minute is "just now". A time in the future counts as "just now".
 * - Each unit is rounded down and kept until the next one is reached (59 minutes, then 1 hour).
 * - From 7 to 29 days the age is in weeks (7 days is "1 week ago", 29 days is "4 weeks ago").
 * - A month is 30 days and a year is 365 days.
 *
 * @param {string} isoInstant - When it happened.
 * @param {Date} now - The current time.
 *
 * @returns {string} The age in words.
 */
export function formatAge(isoInstant: string, now: Date): string {

    const elapsed = now.getTime() - Date.parse(isoInstant)

    if (elapsed < MINUTE) return 'just now'
    if (elapsed < HOUR) return plural(Math.floor(elapsed / MINUTE), 'minute')
    if (elapsed < DAY) return plural(Math.floor(elapsed / HOUR), 'hour')
    if (elapsed < 7 * DAY) return plural(Math.floor(elapsed / DAY), 'day')
    if (elapsed < 30 * DAY) return plural(Math.floor(elapsed / (7 * DAY)), 'week')
    if (elapsed < 365 * DAY) return plural(Math.floor(elapsed / (30 * DAY)), 'month')

    return plural(Math.floor(elapsed / (365 * DAY)), 'year')
}

/** @returns {string} "1 day ago", "2 days ago". */
function plural(count: number, unit: string): string {

    return `${count} ${unit}${count === 1 ? '' : 's'} ago`
}
