import { lazy, Suspense } from 'react'
import LandingPage from './App'
import { useRoute } from '@/features/office/router'
const Office = lazy(() => import('@/features/office/Office'))
export default function Root() {
  const hash = useRoute()
  if (!hash.startsWith('#/')) return <LandingPage />
  return (
    <Suspense
      fallback={
        <p className="wrap" role="status">
          Opening FasalFlow…
        </p>
      }
    >
      <Office path={hash.slice(2)} />
    </Suspense>
  )
}
