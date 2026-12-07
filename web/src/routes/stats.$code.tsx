import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/stats/$code')({ component: Stats })

function Stats() {
  const { code } = Route.useParams()

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold">статистика для {code}</h1>
    </div>
  )
}
