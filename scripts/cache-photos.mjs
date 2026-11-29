import { readFile, rename, rm, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'

const destination = new URL('../src/assets/photos/', import.meta.url)
const sources = JSON.parse(
  await readFile(new URL('sources.json', destination), 'utf8'),
)

for (const [name, { id, width }] of Object.entries(sources)) {
  const url = new URL(
    'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg',
  )
  url.search = new URLSearchParams({
    auto: 'compress',
    cs: 'tinysrgb',
    fm: 'webp',
    q: '82',
    w: String(width),
  })
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok)
    throw new Error(name + ' download failed with HTTP ' + response.status)
  const image = Buffer.from(await response.arrayBuffer())
  if (
    image.toString('ascii', 0, 4) !== 'RIFF' ||
    image.toString('ascii', 8, 12) !== 'WEBP'
  ) {
    throw new Error(name + ' did not return a WebP image')
  }
  const temporary = new URL(name + '-' + randomUUID() + '.tmp', destination)
  try {
    await writeFile(temporary, image)
    await rename(temporary, new URL(name + '.webp', destination))
  } finally {
    await rm(temporary, { force: true })
  }
  console.log(name + ' saved (' + image.length + ' bytes)')
}
