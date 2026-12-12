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
  
  const handleTestPost = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/echo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Content-Type': 'text/plain',
        },
        body: JSON.stringify({ email: 'test@example.com' }),
      })
      const data = await response.json()
      console.log('Echo response:', data)
    } catch (error) {
      console.error('Error sending test POST request:', error)
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold">Скорочувач посилань</h1>
      <p className="mt-4 text-lg">тут буде форма скорочення</p>
      <button onClick={handleTestPost} className="mt-4 px-4 py-2 bg-blue-500 text-white rounded">
        Test POST Request
      </button>
    </div>
  )
}
