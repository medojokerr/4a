"use client"

import { useState, useEffect, useCallback } from "react"
import { useWebSocket } from "./use-websocket"
import type { Room, User, Message, RoomParticipant } from "@/lib/types"

interface RoomState {
  room: Room | null
  participants: RoomParticipant[]
  messages: Message[]
  isLoading: boolean
  error: string | null
}

export function useRoom(roomId: string, user: User | null) {
  const [state, setState] = useState<RoomState>({
    room: null,
    participants: [],
    messages: [],
    isLoading: true,
    error: null
  })

  const websocket = useWebSocket()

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

  // إرسال رسالة
  const sendMessage = useCallback((content: string) => {
    if (!user || !websocket.isConnected || !content.trim()) return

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

    websocket.send('send-message', { roomId, message })
  }, [user, roomId, websocket])

  // الانضمام للغرفة
  const joinRoom = useCallback(() => {
    if (user && websocket.isConnected) {
      websocket.send('join-room', { roomId, user })
    }
  }, [user, roomId, websocket])

  // مغادرة الغرفة
  const leaveRoom = useCallback(() => {
    if (user) {
      websocket.send('leave-room', { roomId, userId: user.id })
    }
  }, [user, roomId, websocket])

  // إعداد مستمعي الأحداث
  useEffect(() => {
    const handleUserJoined = (participant: RoomParticipant) => {
      setState(prev => ({
        ...prev,
        participants: [...prev.participants, participant]
      }))
    }

    const handleUserLeft = (data: { userId: string }) => {
      setState(prev => ({
        ...prev,
        participants: prev.participants.filter(p => p.userId !== data.userId)
      }))
    }

    const handleNewMessage = (message: Message) => {
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, message]
      }))
    }

    websocket.on('user-joined', handleUserJoined)
    websocket.on('user-left', handleUserLeft)
    websocket.on('new-message', handleNewMessage)

    return () => {
      websocket.off('user-joined', handleUserJoined)
      websocket.off('user-left', handleUserLeft)
      websocket.off('new-message', handleNewMessage)
    }
  }, [websocket])

  useEffect(() => {
    loadRoom()
  }, [loadRoom])

  useEffect(() => {
    if (user && state.room && !websocket.isConnected) {
      websocket.connect().then(() => {
        joinRoom()
      })
    }

    return () => {
      leaveRoom()
    }
  }, [user, state.room, websocket, joinRoom, leaveRoom])

  return {
    ...state,
    sendMessage,
    joinRoom,
    leaveRoom,
    refreshRoom: loadRoom
  }
}