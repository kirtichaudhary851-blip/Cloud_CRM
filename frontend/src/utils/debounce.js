// Delays invoking `fn` until `delay` ms have passed since the last call.
// Needed for every future search box (contacts, deals, ...) so we don't
// fire an API request on every keystroke.
export const debounce = (fn, delay = 300) => {
  let timeoutId

  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}
