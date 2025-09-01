import { Card, CardContent } from "@/components/ui/card"
import { Loader2 } from "lucide-react"

interface LoadingProps {
  message?: string
  className?: string
}

export function Loading({ message = "جاري التحميل...", className = "" }: LoadingProps) {
  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50 ${className}`}>
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
          <p className="text-muted-foreground font-arabic">{message}</p>
        </CardContent>
      </Card>
    </div>
  )
}