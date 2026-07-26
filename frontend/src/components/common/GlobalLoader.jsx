import { useLoading } from '../../context/LoadingContext.jsx'
import { Spinner } from './Spinner.jsx'

// Mounted once near the root (see main.jsx). Renders a full-screen overlay
// whenever `useLoading().isLoading` is true — e.g. wired into the axios
// instance later so every API call automatically shows/hides it.
export function GlobalLoader() {
  const { isLoading } = useLoading()

  if (!isLoading) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20">
      <Spinner size="lg" />
    </div>
  )
}
