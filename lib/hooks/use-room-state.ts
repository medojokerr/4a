"use client"

import { useState, useEffect, useCallback } from "react"
import { getWebSocketClient } from "@/lib/websocket/client"
import type { Room, User, Message, RoomParticipant } from "@/lib/types"

interface RoomState {
  room: Room | null
  participants: RoomParticipant[]
  messages: Message[]
  isConnected: boolean
  isLoading: boolean
  error: string | null
}

export function useRoomState(roomId: string, user: User | null) {
  const [state, setState] = useState<RoomState>({
    room: null,
    participants: [],
    messages: [],
    isConnected: false,
    isLoading: true,
    error: null
  })

  const wsClient = getWebSocketClient()

  const updateState = useCallback((updates: Partial<RoomState>) => {
    setState(prev => ({ ...prev, ...updates }))
  }, [])

  // تحميل بيانات الغرفة
  const loadRoom = useCallback(async () => {
    try {
      updateState({ isLoading: true, error: null })
      
      // محاكاة تحميل بيانات الغرفة
      const mockRoom: Room = {
        id: roomId,
        name: "غرفة الثقافة العربية",
        description: "مناقشات ثقافية وأدبية",
        plan: "gold",
        ownerId: "owner1",
        isActive: true,
        isPrivate: false,
        maxUsers: 500,
        currentUsers: 0,
        createdAt: new Date(),
        settings: {
          allowGuests: true,
          requireApproval: false,
          allowVoiceChat: true,
          allowVideoChat: true,
          allowFileSharing: true,
          moderationEnabled: true,
          maxParticipants: 500,
          allowPrivateMessages: true
        },
        participants: []
      }

      updateState({ room: mockRoom, isLoading: false })
    } catch (error) {
      updateState({ 
        error: "فشل في تحميل بيانات الغرفة", 
        isLoading: false 
      })
    }
  }, [roomId, updateState])

  // الاتصال بالغرفة
  const connectToRoom = useCallback(async () => {
    if (!user) return

    try {
      await wsClient.connect()
      
      wsClient.on('user-joined', (participant: RoomParticipant) => {
        setState(prev => ({
          ...prev,
          participants: [...prev.participants, participant]
        }))
      })

      wsClient.on('user-left', (data: { userId: string }) => {
        setState(prev => ({
          ...prev,
          participants: prev.participants.filter(p => p.userId !== data.userId)
        }))
      })

      wsClient.on('new-message', (message: Message) => {
        setState(prev => ({
          ...prev,
          messages: [...prev.messages, message]
        }))
      })

      wsClient.send('join-room', { roomId, user })
      updateState({ isConnected: true })

    } catch (error) {
      updateState({ error: "فشل في الاتصال بالغرفة" })
    }
  }, [user, roomId, wsClient, updateState])

  // إرسال رسالة
  const sendMessage = useCallback((content: string) => {
    if (!user || !state.isConnected || !content.trim()) return

    const message: Message = {
      id: Date.now().toString(),
      content: content.trim(),
      senderId: user.id,
      senderName: user.displayName,
      senderRole: user.role,
      roomId,
      timestamp: new Date(),
      type: "text"
    }

    wsClient.send('send-message', { roomId, message })
  }, [user, roomId, state.isConnected, wsClient])

  // مغادرة الغرفة
  const leaveRoom = useCallback(() => {
    if (user) {
      wsClient.send('leave-room', { roomId, userId: user.id })
    }
    updateState({ isConnected: false })
  }, [user, roomId, wsClient, updateState])

  useEffect(() => {
    loadRoom()
  }, [loadRoom])

  useEffect(() => {
    if (user && state.room) {
      connectToRoom()
    }

    return () => {
      leaveRoom()
    }
  }, [user, state.room, connectToRoom, leaveRoom])

  return {
    ...state,
    sendMessage,
    leaveRoom,
    refreshRoom: loadRoom
  }
}