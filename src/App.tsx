import { Spin } from 'antd'
import { useEffect, useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { bootstrapApp } from './utils/bootstrap'

export default function App() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let cancelled = false
    bootstrapApp().then(() => {
      if (!cancelled) setReady(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (!ready) {
    return (
      <div className="flex h-full items-center justify-center bg-[#F9FAFB]">
        <Spin size="large" />
      </div>
    )
  }

  return <RouterProvider router={router} />
}
