import sources from './sources.json'

const local = import.meta.glob('./*.webp', {
  eager: true,
  import: 'default',
})

export function photo(name) {
  const { id, width } = sources[name]
  return (
    local[`./${name}.webp`] ??
    `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fm=webp&q=82&w=${width}`
  )
}

const fallbacks = import.meta.glob('./fallback/*.webp', {
  eager: true,
  import: 'default',
})

export function fallbackPhoto(name) {
  return fallbacks[`./fallback/${name}.webp`]
}
