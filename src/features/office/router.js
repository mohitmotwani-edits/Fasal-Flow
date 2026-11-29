import { useSyncExternalStore } from 'react'
function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}
export function useRoute() {
  return useSyncExternalStore(subscribe, () => window.location.hash)
}
export function go(path) {
  window.location.hash = '/' + path
}
