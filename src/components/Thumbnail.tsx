import { usePhotoUrl } from '../photo/usePhotoUrl'

export const DECORATIVE_IMAGE = ''

type ThumbnailProps = {
  photoId: string
  alt: string
  className: string
}

export function Thumbnail({ photoId, alt, className }: ThumbnailProps) {
  const url = usePhotoUrl(photoId, 'thumbnail')

  return url ? <img className={className} src={url} alt={alt} /> : <span className={className} aria-hidden="true" />
}
