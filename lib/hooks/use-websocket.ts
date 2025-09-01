"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { APP_CONFIG } from "@/lib/config/app"

interface WebSocketState {
  isConnected: boolean
  isConnecting: boolean
  error: string | null
  lastMessage: any
}

export function useWebSocket(url?: string) {
  const [state, setState] = useState<WebSocketState>({
    isConnected: false,
    isConnecting: false,
    error: null,
    lastMessage: null
  })

  const wsRef = useRef<WebSocket | null>(null)
  const reconnectAttemptsRef = useRef(0)
  const listenersRef = useRef<Map<string, Function[]>>(new Map())

  const updateState = useCallback((updates: Partial<WebSocketState>) => {
    setState(prev => ({ ...prev, ...updates }))
  }, [])

  const connect = useCallback(async () => {
    const wsUrl = url || APP_CONFIG.websocket.url
    
    try {
      updateState({ isConnecting: true, error: null })
      
      wsRef.current = new WebSocket(wsUrl)

      wsRef.current.onopen = () => {
        console.log('[Leqaa] WebSocket متصل')
        reconnectAttemptsRef.current = 0
        updateState({ isConnected: true, isConnecting: false })
      }

      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)
          updateState({ lastMessage: data })
          
          // تشغيل المستمعين
          const listeners = listenersRef.current.get(data.type) || []
          listeners.forEach(listener => listener(data.payload))
        } catch (error) {
          console.error('[Leqaa] خطأ في تحليل الرسالة:', error)
        }
      }

      wsRef.current.onclose = () => {
        updateState({ isConnected: false })
        handleReconnect()
      }

      wsRef.current.onerror = (error) => {
        console.error('[Leqaa] خطأ WebSocket:', error)
        updateState({ error: "خطأ في الاتصال", isConnecting: false })
      }

    } catch (error) {
      updateState({ error: "فشل في الاتصال", isConnecting: false })
    }
  }, [url, updateState])

  const handleReconnect = useCallback(() => {
    if (reconnectAttemptsRef.current < APP_CONFIG.websocket.reconnectAttempts) {
      reconnectAttemptsRef.current++
      const delay = APP_CONFIG.websocket.reconnectDelay * reconnectAttemptsRef.current
      
      setTimeout(() => {
        console.log(`[Leqaa] إعادة الاتصال... المحاولة ${reconnectAttemptsRef.current}`)
        connect()
      }, delay)
    }
  }, [connect])

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close()
      wsRef.current = null
    }
    updateState({ isConnected: false, isConnecting: false })
  }, [updateState])

  const send = useCallback((type: string, payload: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }))
    }
  }, [])

  const on = useCallback((event: string, callback: Function) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, [])
    }
    listenersRef.current.get(event)!.push(callback)
  }, [])

  const off = useCallback((event: string, callback: Function) => {
    const listeners = listenersRef.current.get(event)
    if (listeners) {
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [])

  useEffect(() => {
    return () => {
      disconnect()
    }
  }, [disconnect])

  return {
    ...state,
    connect,
    disconnect,
    send,
    on,
    off
  }
}