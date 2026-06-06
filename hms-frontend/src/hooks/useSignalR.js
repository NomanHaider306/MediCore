import { useEffect, useRef, useState } from 'react'
import * as signalR from '@microsoft/signalr'

export function useSignalR(groupName) {
  const connectionRef = useRef(null)
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)

  useEffect(() => {
    if (!groupName) return

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/hubs/appointments`, {
        withCredentials: true,
      })
      .withAutomaticReconnect()
      .build()

    connection.on('AppointmentUpdated', (data) => {
      setLastUpdate(data)
    })

    connection.start()
      .then(() => {
        setIsConnected(true)
        return connection.invoke('JoinGroup', groupName)
      })
      .catch(console.error)

    connectionRef.current = connection

    return () => {
      connection.stop()
    }
  }, [groupName])

  return { isConnected, lastUpdate }
}
