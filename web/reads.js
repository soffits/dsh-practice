export function newestFirst() {
  let issued = 0
  let shown = 0
  return {
    start() {
      const seq = ++issued
      return { fresh: () => seq >= shown, show: () => { shown = seq } }
    },
  }
}
