"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { RoleBadge } from "@/components/ui/role-badge"
import { RoomPlanBadge } from "@/components/ui/room-plan-badge"
import { GuestEntry } from "@/components/guest/guest-entry"
import { MediaControls } from "@/components/media/media-controls"
import { InteractiveReactions } from "@/components/room/interactive-reactions"
import { useRoomState } from "@/lib/hooks/use-room-state"
import { useMediaStream } from "@/hooks/use-media-stream"
import { validateMessage, sanitizeMessage } from "@/lib/utils/validation"
import { performanceMonitor } from "@/lib/utils/performance"
import type { Room, User } from "@/lib/types"
import {
  Send,
  Users,
  Settings,
  ArrowLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Phone,
  PhoneOff,
  Crown,
  Shield,
  Star
} from "lucide-react"
import Link from "next/link"

interface RoomInterfaceProps {
  room: Room
  user: User | null
  onUserJoin?: (guestData: { displayName: string; country: string }) => void
}

export function RoomInterface({ room, user, onUserJoin }: RoomInterfaceProps) {
  const [newMessage, setNewMessage] = useState("")
  const [isInCall, setIsInCall] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const roomState = useRoomState(room.id, user)
  const [mediaState, mediaControls] = useMediaStream()

  // التمرير التلقائي للرسائل الجديدة
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [roomState.messages])

  // إرسال رسالة مع التحقق
  const handleSendMessage = () => {
    const validation = validateMessage(newMessage)
    if (!validation.isValid) {
      // عرض رسالة خطأ
      return
    }

    const sanitized = sanitizeMessage(newMessage)
    
    performanceMonitor.measureTime('send-message', () => {
      roomState.sendMessage(sanitized)
    })
    
    setNewMessage("")
  }

  // معالجة الانضمام كضيف
  const handleGuestJoin = (guestData: { displayName: string; country: string }) => {
    onUserJoin?.(guestData)
  }

  // معالجة المكالمات
  const handleJoinCall = async () => {
    setIsInCall(true)
    await mediaControls.startAudio()
  }

  const handleLeaveCall = () => {
    setIsInCall(false)
    mediaControls.cleanup()
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "master": return <Crown className="w-4 h-4 text-yellow-500" />
      case "super_admin": return <Shield className="w-4 h-4 text-red-500" />
      case "admin": return <Star className="w-4 h-4 text-blue-500" />
      default: return null
    }
  }

  // إذا لم يكن المستخدم مسجل دخول، عرض نموذج الضيف
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <GuestEntry roomName={room.name} onGuestJoin={handleGuestJoin} />
        </div>
      </div>
    )
  }

  if (roomState.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="font-arabic">جاري تحميل الغرفة...</p>
        </div>
      </div>
    )
  }

  if (roomState.error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <p className="text-red-600 font-arabic mb-4">{roomState.error}</p>
            <Button onClick={roomState.refreshRoom} className="font-arabic">
              إعادة المحاولة
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50">
      {/* شريط التنقل العلوي */}
      <div className="bg-white/80 backdrop-blur-md border-b shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/rooms">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold font-arabic">{room.name}</h1>
                  <div className="flex items-center gap-2">
                    <RoomPlanBadge plan={room.plan} size="sm" />
                    <Badge variant="secondary" className="font-arabic text-xs">
                      {roomState.participants.length} مشارك
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* أدوات التحكم السريعة */}
            <div className="flex items-center gap-2">
              <Button
                variant={isInCall ? "destructive" : "outline"}
                size="sm"
                onClick={isInCall ? handleLeaveCall : handleJoinCall}
                className="font-arabic"
              >
                {isInCall ? <PhoneOff className="w-4 h-4 ml-2" /> : <Phone className="w-4 h-4 ml-2" />}
                {isInCall ? "إنهاء" : "انضمام"}
              </Button>
              
              {isInCall && (
                <>
                  <Button
                    variant={mediaState.isAudioEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={mediaControls.toggleAudio}
                  >
                    {mediaState.isAudioEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </Button>
                  <Button
                    variant={mediaState.isVideoEnabled ? "default" : "outline"}
                    size="sm"
                    onClick={mediaControls.toggleVideo}
                  >
                    {mediaState.isVideoEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </Button>
                </>
              )}
              
              <Button variant="ghost" size="icon">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
          {/* منطقة الدردشة الرئيسية */}
          <div className="lg:col-span-3 flex flex-col">
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-arabic">الدردشة</CardTitle>
                  {room.settings.welcomeMessage && (
                    <Badge variant="outline" className="font-arabic">
                      رسالة ترحيب متاحة
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-0">
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {/* رسالة الترحيب */}
                    {room.settings.welcomeMessage && (
                      <div className="bg-gradient-to-r from-pink-50 to-purple-50 border border-pink-200 rounded-lg p-4 text-center">
                        <p className="text-pink-800 font-arabic">{room.settings.welcomeMessage}</p>
                      </div>
                    )}

                    {/* الرسائل */}
                    {roomState.messages.map((message) => (
                      <div key={message.id} className="flex items-start gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src="/placeholder.svg" />
                          <AvatarFallback className="font-arabic">
                            {message.senderName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm font-arabic">{message.senderName}</span>
                            <RoleBadge role={message.senderRole} size="sm" />
                            {getRoleIcon(message.senderRole)}
                            <span className="text-xs text-gray-500">{formatTime(message.timestamp)}</span>
                          </div>
                          <div className="bg-white rounded-lg p-3 shadow-sm border">
                            <p className="text-right font-arabic">{message.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                <Separator />

                {/* منطقة إدخال الرسائل */}
                <div className="p-4">
                  <div className="flex gap-2">
                    <Button 
                      onClick={handleSendMessage} 
                      size="sm"
                      disabled={!newMessage.trim()}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="اكتب رسالتك هنا..."
                      className="font-arabic text-right"
                      dir="rtl"
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault()
                          handleSendMessage()
                        }
                      }}
                      maxLength={500}
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground">
                    <span className="font-arabic">
                      {newMessage.length}/500
                    </span>
                    <span className="font-arabic">
                      اضغط Enter للإرسال، Shift+Enter لسطر جديد
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* الشريط الجانبي */}
          <div className="lg:col-span-1 space-y-4">
            {/* قائمة المشاركين */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-arabic">
                  <Users className="w-5 h-5" />
                  المشاركون ({roomState.participants.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {roomState.participants.map((participant) => (
                      <div key={participant.userId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                        <div className="relative">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src="/placeholder.svg" />
                            <AvatarFallback className="font-arabic text-xs">
                              {participant.user.displayName.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                            participant.user.isOnline ? "bg-green-500" : "bg-gray-400"
                          }`} />
                        </div>
                        <div className="flex-1 text-right">
                          <div className="flex items-center gap-2 justify-end">
                            <RoleBadge role={participant.role} size="sm" />
                            {getRoleIcon(participant.role)}
                            <span className="font-medium text-sm font-arabic">{participant.user.displayName}</span>
                          </div>
                          <p className="text-xs text-gray-500 font-arabic">
                            {participant.user.isOnline ? "متصل الآن" : "غير متصل"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* أدوات التحكم في الوسائط */}
            <MediaControls
              isInCall={isInCall}
              isAudioEnabled={mediaState.isAudioEnabled}
              isVideoEnabled={mediaState.isVideoEnabled}
              isScreenSharing={mediaState.isScreenSharing}
              participantCount={roomState.participants.length}
              onJoinCall={handleJoinCall}
              onLeaveCall={handleLeaveCall}
              onToggleAudio={mediaControls.toggleAudio}
              onToggleVideo={mediaControls.toggleVideo}
              onToggleScreenShare={mediaControls.startScreenShare}
              onRaiseHand={() => {}}
              onSendReaction={(reaction) => {
                roomState.sendMessage(`تفاعل: ${reaction}`)
              }}
            />

            {/* التفاعلات */}
            <InteractiveReactions
              onReactionSend={(reaction) => {
                roomState.sendMessage(`تفاعل: ${reaction}`)
              }}
              isGuest={user?.isGuest}
            />
          </div>
        </div>
      </div>
    </div>
  )
}