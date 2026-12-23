import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import * as ExternalPlugin from "./.quartz/plugins"
import GardenDates from "./quartz/components/GardenDates"
import NoteStatus from "./quartz/components/NoteStatus"

// Sidebar order: the welcome page first, then folders, then notes, each by title.
// Tags are added after the title, each marked with an invisible U+2063 character that
// tagBadgeScript below looks for to turn them into badges (styled in custom.scss).
// These functions run in the browser, so they can't use anything defined outside them.
ExternalPlugin.Explorer({
  sortFn: (a, b) => {
    if (a.data?.slug === "welcome") return -1
    if (b.data?.slug === "welcome") return 1
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1
    return (a.displayName ?? "").localeCompare(b.displayName ?? "", undefined, {
      numeric: true,
      sensitivity: "base",
    })
  },
  mapFn: (node) => {
    const tags = (node.data?.tags ?? []) as string[]
    if (!node.isFolder && tags.length > 0) {
      node.displayName = `${node.displayName} ${tags.map((tag) => `\u2063#${tag}`).join(" ")}`
    }
    return node
  },
})

// The sidebar is drawn in the browser and redrawn on navigation, so watch it for changes.
const tagBadgeScript = `(() => {
  const addBadges = (explorer) => {
    for (const link of explorer.querySelectorAll(".explorer-ul a")) {
      const el = link.querySelector(".nav-file-title-content") ?? link
      if (!el.textContent.includes("\\u2063")) continue
      const [title, ...tags] = el.textContent.split("\\u2063")
      el.textContent = title.trim()
      for (const tag of tags) {
        const badge = document.createElement("span")
        badge.className = "explorer-tag"
        badge.textContent = tag.trim().replace(/^#/, "")
        el.append(" ", badge)
      }
    }
  }
  let observers = []
  const watch = () => {
    observers.forEach((observer) => observer.disconnect())
    observers = [...document.querySelectorAll(".explorer")].map((explorer) => {
      addBadges(explorer)
      const observer = new MutationObserver(() => addBadges(explorer))
      observer.observe(explorer, { childList: true, subtree: true })
      return observer
    })
  }
  document.addEventListener("nav", watch)
  document.addEventListener("render", watch)
  watch()
})()`

const config = await loadQuartzConfig()
config.plugins.transformers.push({
  name: "SidebarTagBadges",
  externalResources: () => ({
    js: [{ loadTime: "afterDOMReady", contentType: "inline", script: tagBadgeScript }],
  }),
})
export default config

// Below the title and reading time, show each note's status and when it was planted and tended
const { defaults } = await loadQuartzLayout()
export const layout = await loadQuartzLayout({
  defaults: { beforeBody: [...(defaults.beforeBody ?? []), NoteStatus, GardenDates] },
})
