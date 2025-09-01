"use client"

import { APP_CONFIG } from "@/lib/constants/app-config"
import { errorHandler } from "@/lib/utils/error-handling"
import { performanceMonitor } from "@/lib/utils/performance"

export interface WebSocketMessage {
  type: string
  payload: any
  timestamp: Date
  id: string
}

export class EnhancedWebSocketClient {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private listeners: Map<string, Function[]> = new Map()
  private messageQueue: WebSocketMessage[] = []
  private heartbeatInterval: NodeJS.Timeout | null = null
  private isReconnecting = false

  constructor(private url: string = APP_CONFIG.websocket.url) {}

  async connect(): Promise<void> {
    return performanceMonitor.measureAsyncTime('websocket-connect', async () => {
      return new Promise((resolve, reject) => {
        try {
          this.ws = new WebSocket(this.url)

          this.ws.onopen = () => {
            console.log('[Leqaa] WebSocket متصل')
            this.reconnectAttempts = 0
            this.isReconnecting = false
            this.startHeartbeat()
            this.processMessageQueue()
            this.emit('connected')
            resolve()
          }

          this.ws.onmessage = (event) => {
            try {
              const data = JSON.parse(event.data)
              this.handleMessage(data)
            } catch (error) {
              errorHandler.logError(error as Error, {
                action: 'websocket-message-parse',
                severity: 'medium'
              })
            }
          }

          this.ws.onclose = (event) => {
            console.log('[Leqaa] WebSocket منقطع', event.code, event.reason)
            this.stopHeartbeat()
            this.emit('disconnected', { code: event.code, reason: event.reason })
            
            if (!event.wasClean && !this.isReconnecting) {
              this.handleReconnect()
            }
          }

          this.ws.onerror = (error) => {
            console.error('[Leqaa] خطأ WebSocket:', error)
            errorHandler.logError('WebSocket connection error', {
              action: 'websocket-error',
              severity: 'high'
            })
            this.emit('error', error)
            reject(error)
          }

        } catch (error) {
          errorHandler.logError(error as Error, {
            action: 'websocket-connect',
            severity: 'critical'
          })
          reject(error)
        }
      })
    })
  }

  disconnect(): void {
    this.isReconnecting = false
    this.stopHeartbeat()
    
    if (this.ws) {
      this.ws.close(1000, 'Client disconnect')
      this.ws = null
    }
    
    this.emit('disconnected', { code: 1000, reason: 'Client disconnect' })
  }

  send(type: string, payload: any): void {
    const message: WebSocketMessage = {
      type,
      payload,
      timestamp: new Date(),
      id: Date.now().toString()
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(message))
      } catch (error) {
        errorHandler.logError(error as Error, {
          action: 'websocket-send',
          severity: 'medium'
        })
        this.queueMessage(message)
      }
    } else {
      this.queueMessage(message)
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, [])
    }
    this.listeners.get(event)!.push(callback)
  }

  off(event: string, callback: Function): void {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      const index = eventListeners.indexOf(callback)
      if (index > -1) {
        eventListeners.splice(index, 1)
      }
    }
  }

  private handleMessage(data: any): void {
    performanceMonitor.measureTime('websocket-message-handle', () => {
      this.emit(data.type, data.payload)
    })
  }

  private emit(event: string, data?: any): void {
    const eventListeners = this.listeners.get(event)
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data)
        } catch (error) {
          errorHandler.logError(error as Error, {
            action: 'websocket-event-callback',
            severity: 'medium'
          })
        }
      })
    }
  }

  private queueMessage(message: WebSocketMessage): void {
    this.messageQueue.push(message)
    
    // الاحتفاظ بآخر 100 رسالة فقط
    if (this.messageQueue.length > 100) {
      this.messageQueue.shift()
    }
  }

  private processMessageQueue(): void {
    while (this.messageQueue.length > 0) {
      const message = this.messageQueue.shift()!
      this.send(message.type, message.payload)
    }
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= APP_CONFIG.websocket.reconnectAttempts) {
      errorHandler.logError('Max reconnection attempts reached', {
        action: 'websocket-reconnect',
        severity: 'critical'
      })
      this.emit('max-reconnect-attempts')
      return
    }

    this.isReconnecting = true
    this.reconnectAttempts++
    
    const delay = APP_CONFIG.websocket.reconnectDelay * this.reconnectAttempts

    setTimeout(() => {
      console.log(`[Leqaa] إعادة الاتصال... المحاولة ${this.reconnectAttempts}`)
      this.connect().catch(() => {
        // سيتم التعامل مع الخطأ في onclose
      })
    }, delay)
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send('ping', { timestamp: Date.now() })
      }
    }, 30000) // كل 30 ثانية
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  // الحصول على حالة الاتصال
  getConnectionState(): {
    isConnected: boolean
    reconnectAttempts: number
    queuedMessages: number
  } {
    return {
      isConnected: this.ws?.readyState === WebSocket.OPEN,
      reconnectAttempts: this.reconnectAttempts,
      queuedMessages: this.messageQueue.length
    }
  }
}

// Singleton instance محسن
let wsClient: EnhancedWebSocketClient | null = null

export function getWebSocketClient(): EnhancedWebSocketClient {
  if (!wsClient) {
    wsClient = new EnhancedWebSocketClient()
  }
  return wsClient
}