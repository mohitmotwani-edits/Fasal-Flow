import { photo, fallbackPhoto } from '@/assets/photos'
export default function Photo({ name, ...props }) {
  const backup = fallbackPhoto(name)
  return (
    <img
      key={name}
      {...props}
      src={photo(name)}
      onError={(event) => {
        const image = event.currentTarget
        if (image.getAttribute('src') !== backup) image.src = backup
      }}
    />
  )
}
