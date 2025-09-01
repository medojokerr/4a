"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useMediaStream } from "@/hooks/use-media-stream"
import { Video, VideoOff, Mic, MicOff, Monitor, MonitorOff, Maximize2, Minimize2 } from "lucide-react"

interface VideoChatProps {
  roomId: string
  userId: string
  participants: Array<{
    id: string
    name: string
    avatar?: string
    role: string
    hasVideo?: boolean
    hasAudio?: boolean
    stream?: MediaStream
  }>
  onParticipantUpdate?: (participants: any[]) => void
}

export function VideoChat({ roomId, userId, participants, onParticipantUpdate }: VideoChatProps) {
  const [mediaState, mediaControls] = useMediaStream()
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null)
  
  const localVideoRef = useRef<HTMLVideoElement>(null)
  const remoteVideoRefs = useRef<Map<string, HTMLVideoElement>>(new Map())

  // إعداد الفيديو المحلي
  useEffect(() => {
    if (localVideoRef.current && mediaState.stream) {
      localVideoRef.current.srcObject = mediaState.stream
    }
  }, [mediaState.stream])

  // إعداد الفيديو البعيد
  useEffect(() => {
    participants.forEach(participant => {
      if (participant.stream && participant.id !== userId) {
        const videoElement = remoteVideoRefs.current.get(participant.id)
        if (videoElement) {
          videoElement.srcObject = participant.stream
        }
      }
    })
  }, [participants, userId])

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  const selectMainVideo = (participantId: string) => {
    setSelectedParticipant(participantId === selectedParticipant ? null : participantId)
  }

  const mainParticipant = selectedParticipant 
    ? participants.find(p => p.id === selectedParticipant)
    : participants.find(p => p.hasVideo && p.id !== userId)

  return (
    <Card className={`w-full ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-arabic flex items-center gap-2">
            <Video className="w-5 h-5 text-primary" />
            الدردشة المرئية
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-arabic">
              {participants.filter(p => p.hasVideo).length} كاميرا نشطة
            </Badge>
            <Button variant="ghost" size="sm" onClick={toggleFullscreen}>
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* الفيديو الرئيسي */}
        <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
          {mainParticipant ? (
            <video
              ref={(el) => {
                if (el && mainParticipant.stream) {
                  el.srcObject = mainParticipant.stream
                  remoteVideoRefs.current.set(mainParticipant.id, el)
                }
              }}
              autoPlay
              playsInline
              muted={mainParticipant.id === userId}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center text-white">
                <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-arabic">لا يوجد بث مرئي نشط</p>
              </div>
            </div>
          )}

          {/* معلومات المتحدث الرئيسي */}
          {mainParticipant && (
            <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-2 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="font-arabic text-sm">{mainParticipant.name}</span>
                {mainParticipant.hasAudio && <Mic className="w-3 h-3" />}
              </div>
            </div>
          )}
        </div>

        {/* شبكة الفيديوهات الصغيرة */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* الفيديو المحلي */}
          <div 
            className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary"
            onClick={() => selectMainVideo(userId)}
          >
            {mediaState.isVideoEnabled ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Avatar className="w-12 h-12">
                  <AvatarImage src="/placeholder.svg" />
                  <AvatarFallback className="font-arabic">
                    {participants.find(p => p.id === userId)?.name?.charAt(0) || "أ"}
                  </AvatarFallback>
                </Avatar>
              </div>
            )}
            
            <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
              <div className="flex items-center gap-1">
                <span className="font-arabic">أنت</span>
                {mediaState.isAudioEnabled ? (
                  <Mic className="w-3 h-3" />
                ) : (
                  <MicOff className="w-3 h-3 text-red-400" />
                )}
              </div>
            </div>
          </div>

          {/* فيديوهات المشاركين */}
          {participants
            .filter(p => p.id !== userId)
            .map((participant) => (
              <div
                key={participant.id}
                className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary"
                onClick={() => selectMainVideo(participant.id)}
              >
                {participant.hasVideo && participant.stream ? (
                  <video
                    ref={(el) => {
                      if (el) {
                        el.srcObject = participant.stream!
                        remoteVideoRefs.current.set(participant.id, el)
                      }
                    }}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                      <AvatarFallback className="font-arabic">
                        {participant.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}

                <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                  <div className="flex items-center gap-1">
                    <span className="font-arabic">{participant.name}</span>
                    {participant.hasAudio ? (
                      <Mic className="w-3 h-3" />
                    ) : (
                      <MicOff className="w-3 h-3 text-red-400" />
                    )}
                  </div>
                </div>

                {selectedParticipant === participant.id && (
                  <div className="absolute inset-0 ring-2 ring-primary rounded-lg" />
                )}
              </div>
            ))}
        </div>

        {/* أدوات التحكم */}
        <div className="flex items-center justify-center gap-3 pt-4 border-t">
          <Button
            onClick={mediaControls.toggleVideo}
            variant={mediaState.isVideoEnabled ? "default" : "destructive"}
            size="sm"
            className="font-arabic"
          >
            {mediaState.isVideoEnabled ? (
              <Video className="w-4 h-4 ml-2" />
            ) : (
              <VideoOff className="w-4 h-4 ml-2" />
            )}
            {mediaState.isVideoEnabled ? "إيقاف الكاميرا" : "تشغيل الكاميرا"}
          </Button>

          <Button
            onClick={mediaControls.startScreenShare}
            variant={mediaState.isScreenSharing ? "default" : "outline"}
            size="sm"
            className="font-arabic"
          >
            {mediaState.isScreenSharing ? (
              <MonitorOff className="w-4 h-4 ml-2" />
            ) : (
              <Monitor className="w-4 h-4 ml-2" />
            )}
            {mediaState.isScreenSharing ? "إيقاف المشاركة" : "مشاركة الشاشة"}
          </Button>
        </div>

        {/* معلومات الجودة */}
        <div className="text-xs text-muted-foreground text-center font-arabic">
          جودة الفيديو: HD • معدل الإطارات: 30fps
        </div>
      </CardContent>
    </Card>
  )
}