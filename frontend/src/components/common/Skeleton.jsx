import { classNames } from '../../utils/classNames.js'

// Generic "loading" pulse block. Pass a className to shape it (width,
// height, rounding) to whatever real content it's standing in for.
export function Skeleton({ className = '' }) {
  return <div className={classNames('animate-pulse rounded-md bg-gray-200', className)} />
}
