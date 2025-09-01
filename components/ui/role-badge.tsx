import { Badge } from "@/components/ui/badge"
import { ROLE_DEFINITIONS, type UserRole } from "@/lib/types"
import { Crown, Shield, Star, Users, User, UserCheck } from "lucide-react"

interface RoleBadgeProps {
  role: UserRole
  size?: "sm" | "md" | "lg"
  showIcon?: boolean
  showText?: boolean
  className?: string
}

const roleIcons = {
  master: Crown,
  super_admin: Shield,
  admin: Star,
  moderator: Users,
  member: User,
  guest: UserCheck,
}

export function RoleBadge({ role, size = "md", showIcon = true, showText = true, className = "" }: RoleBadgeProps) {
  const roleDefinition = ROLE_DEFINITIONS[role]
  const Icon = roleIcons[role]

  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-2",
  }

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5",
  }

  return (
    <Badge
      className={`font-arabic font-medium border-0 text-white ${sizeClasses[size]} ${className}`}
      style={{ backgroundColor: roleDefinition.color }}
    >
      {showIcon && <Icon className={`${iconSizes[size]} ${showText ? "ml-1" : ""}`} />}
      {showText && roleDefinition.nameAr}
    </Badge>
  )
}