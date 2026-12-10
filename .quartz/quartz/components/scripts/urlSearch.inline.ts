function triggerUrlSearch() {
  const params = new URLSearchParams(window.location.search)
  const hasQuery = params.has("q") || params.has("search")
  if (!hasQuery) return

  const query = (params.get("q") ?? params.get("search") ?? "").trim()
  const searchEls = Array.from(document.querySelectorAll(".search"))
  const searchEl =
    (searchEls.find((el) => (el as HTMLElement).offsetParent !== null) as HTMLElement | undefined) ??
    (searchEls[0] as HTMLElement | undefined)
  if (!searchEl) return

  let cancelled = false
  let observer: MutationObserver | null = null
  let timerId: number | null = null
  let timeoutId: number | null = null

  const cleanup = () => {
    cancelled = true
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (timerId !== null) {
      window.clearTimeout(timerId)
      timerId = null
    }
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  window.addCleanup(cleanup)

  const openAndSearch = () => {
    if (cancelled) return
    const searchButton = searchEl.querySelector<HTMLButtonElement>(".search-button")
    const searchBar = searchEl.querySelector<HTMLInputElement>(".search-bar")
    const searchContainer = searchEl.querySelector<HTMLElement>(".search-container")
    if (!searchButton || !searchBar || !searchContainer) return

    if (!searchContainer.classList.contains("active")) {
      searchButton.click()
    }
    if (query) {
      searchBar.value = query
      searchBar.dispatchEvent(new Event("input", { bubbles: true }))
    }
    searchBar.focus()
    searchBar.setSelectionRange(searchBar.value.length, searchBar.value.length)
    cleanup()
  }

  const isSearchInitialized = () => searchEl.querySelector(".tag-suggestions") !== null

  const scheduleOpen = () => {
    if (timerId !== null) return
    // Yield one tick so synchronous listener registration after DOM insertion finishes
    timerId = window.setTimeout(openAndSearch, 0)
  }

  if (isSearchInitialized()) {
    scheduleOpen()
    return
  }

  observer = new MutationObserver(() => {
    if (isSearchInitialized()) {
      observer?.disconnect()
      observer = null
      scheduleOpen()
    }
  })
  observer.observe(searchEl, { childList: true, subtree: true })

  // Stop observing if search fails to initialize within 10 seconds
  timeoutId = window.setTimeout(cleanup, 10000)
}

document.addEventListener("nav", triggerUrlSearch)
