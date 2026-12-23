import { QuartzComponent, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

// The values to use for a note's `status` property, in any mix of upper and lower case
const STATUSES = [
  { label: "Seedling", emoji: "🌱" },
  { label: "Cultivating", emoji: "🪴" },
  { label: "Fully Grown", emoji: "🌳" },
]

/** How developed a note is, from `status` in its frontmatter. */
const NoteStatus: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
  const value: unknown = fileData.frontmatter?.status
  const text = String((Array.isArray(value) ? value[0] : value) ?? "").trim()
  if (!text) return null

  const status = STATUSES.find(({ label }) => label.toLowerCase() === text.toLowerCase())
  if (!status) {
    const expected = STATUSES.map(({ label }) => label).join(", ")
    console.warn(`${fileData.filePath}: unknown status "${text}", not shown. Use ${expected}.`)
    return null
  }

  return (
    <p class={classNames(displayClass, "note-status")}>
      <span>
        {status.emoji} {status.label}
      </span>
    </p>
  )
}

NoteStatus.css = `
.note-status {
  margin: 0.5rem 0;
}

.note-status > span {
  display: inline-block;
  padding: 0 0.6rem;
  border-radius: 8px;
  background-color: var(--highlight);
  color: var(--secondary);
  font-size: 0.9rem;
  font-weight: 600;
}
`

export default NoteStatus
