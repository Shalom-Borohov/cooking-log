import './Magnet.css'

type MagnetSize = 'small' | 'medium' | 'large'

type MagnetProps = {
  size: MagnetSize
  isPlaced?: boolean
}

export function Magnet({ size, isPlaced = true }: MagnetProps) {
  return <span className={`magnet magnet-${size}`} data-placed={isPlaced} aria-hidden="true" />
}
