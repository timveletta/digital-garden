import { QuartzComponent, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

// Obsidian writes local times without an offset (2026-12-17T13:25), but the site is built on a
// server in UTC, so say which timezone they are in. Perth has no daylight saving.
const TIME_ZONE = "Australia/Perth"
const UTC_OFFSET = "+08:00"

function parseDate(value: unknown): Date | undefined {
  if (value instanceof Date) return isNaN(value.getTime()) ? undefined : value
  if (typeof value !== "string") return undefined

  const local = value.trim().match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2})?))?$/)
  const date = new Date(local ? `${local[1]}T${local[2] ?? "00:00"}${UTC_OFFSET}` : value)
  return isNaN(date.getTime()) ? undefined : date
}

/** When a note was first created ("planted") and last changed ("tended"), from its frontmatter. */
const GardenDates: QuartzComponent = ({ fileData, cfg, displayClass }: QuartzComponentProps) => {
  const planted = parseDate(fileData.frontmatter?.created)
  const tended = parseDate(fileData.frontmatter?.modified)
  const showTended = tended && tended.getTime() !== planted?.getTime()
  if (!planted && !showTended) return null

  const time = (date: Date) => (
    <time datetime={date.toISOString()}>
      {date.toLocaleString(cfg.locale, {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: TIME_ZONE,
      })}
    </time>
  )

  return (
    <p class={classNames(displayClass, "garden-dates")}>
      {planted && <span>🌱 Planted {time(planted)}</span>}
      {showTended && <span>🌿 Last tended {time(tended)}</span>}
    </p>
  )
}

GardenDates.css = `
.garden-dates {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;
  margin: 0;
  color: var(--darkgray);
}

/* GardenDates replaces the single date next to the reading time */
.content-meta time {
  display: none;
}
`

export default GardenDates
