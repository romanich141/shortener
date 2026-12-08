import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  useEffect(() => {
    const getHealth = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/health`)
        const data = await response.json()
        console.log('Health check:', data)
      } catch (error) {
        console.error('Error fetching health check:', error)
      }
    }

    getHealth()
  }, []);
  
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold">Скорочувач посилань</h1>
      <p className="mt-4 text-lg">тут буде форма скорочення</p>
    </div>
  )
}
