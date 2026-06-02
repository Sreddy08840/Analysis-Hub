import { Link } from 'react-router-dom'
import { Card } from '../shared/components/Card'
import { Button } from '../shared/components/Button'

export function NotFoundPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <Card className="w-full max-w-md p-6 text-center">
        <div className="text-lg font-semibold">Page not found</div>
        <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The page you’re looking for doesn’t exist.
        </div>
        <div className="mt-5 flex justify-center">
          <Link to="/">
            <Button>Go to dashboard</Button>
          </Link>
        </div>
      </Card>
    </div>
  )
}

