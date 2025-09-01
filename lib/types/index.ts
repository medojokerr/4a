// نظام الأنواع الموحد والمحسن لتطبيق لقاء
export type UserRole = "guest" | "member" | "moderator" | "admin" | "super_admin" | "master"
export type RoomPlan = "basic" | "silver" | "gold" | "premium"

export interface User {
  id: string
  username: string
  displayName: string
  email?: string
  country?: string
  avatar?: string
  role: UserRole
  isOnline: boolean
  joinedAt: Date
  lastSeen: Date
  isGuest?: boolean
}

export interface Room {
  id: string
  name: string
  description?: string
  plan: RoomPlan
  ownerId: string
  isActive: boolean
  isPrivate: boolean
  maxUsers: number
  currentUsers: number
  createdAt: Date
  settings: RoomSettings
  participants: RoomParticipant[]
}

export interface RoomSettings {
  allowGuests: boolean
  requireApproval: boolean
  allowVoiceChat: boolean
  allowVideoChat: boolean
  allowFileSharing: boolean
  moderationEnabled: boolean
  welcomeMessage?: string
  maxParticipants: number
  allowPrivateMessages: boolean
}

export interface RoomParticipant {
  userId: string
  user: User
  role: UserRole
  joinedAt: Date
  isMuted: boolean
  isSpeaking: boolean
  permissions: RoomPermissions
}

export interface RoomPermissions {
  canSpeak: boolean
  canVideo: boolean
  canChat: boolean
  canInvite: boolean
  canKick: boolean
  canMute: boolean
  canManageRoom: boolean
}

export interface Message {
  id: string
  content: string
  senderId: string
  senderName: string
  senderRole: UserRole
  roomId: string
  timestamp: Date
  type: "text" | "system" | "reaction"
  replyTo?: string
}

export interface RoomPlanDefinition {
  id: RoomPlan
  name: string
  nameAr: string
  color: string
  maxUsers: number
  price: number
  features: string[]
}

// تعريف خطط الغرف المحسنة
export const ROOM_PLANS: RoomPlanDefinition[] = [
  {
    id: "premium",
    name: "Premium",
    nameAr: "مميز",
    color: "#8B5CF6",
    maxUsers: 1000,
    price: 99,
    features: [
      "جميع الميزات",
      "تسجيل الجلسات",
      "تحليلات متقدمة",
      "دعم VIP 24/7",
      "API متقدم",
      "تخصيص كامل"
    ]
  },
  {
    id: "gold",
    name: "Gold",
    nameAr: "ذهبي",
    color: "#F59E0B",
    maxUsers: 500,
    price: 49,
    features: [
      "دردشة نصية وصوتية ومرئية",
      "هدايا افتراضية",
      "إدارة متقدمة للأدوار",
      "تحليلات أساسية",
      "دعم فني"
    ]
  },
  {
    id: "silver",
    name: "Silver",
    nameAr: "فضي",
    color: "#9CA3AF",
    maxUsers: 200,
    price: 19,
    features: [
      "دردشة نصية وصوتية",
      "إدارة أساسية للأدوار",
      "رموز تعبيرية متقدمة",
      "دعم مجتمعي"
    ]
  },
  {
    id: "basic",
    name: "Basic",
    nameAr: "أساسي",
    color: "#6B7280",
    maxUsers: 50,
    price: 0,
    features: [
      "دردشة نصية",
      "استماع للبث",
      "رموز تعبيرية أساسية",
      "دعم مجتمعي"
    ]
  }
]

// تعريف الأدوار والصلاحيات المحسن
export const ROLE_DEFINITIONS: Record<UserRole, {
  nameAr: string
  color: string
  hierarchy: number
  permissions: string[]
  description: string
}> = {
  guest: {
    nameAr: "ضيف",
    color: "#9CA3AF",
    hierarchy: 1,
    permissions: ["chat", "listen", "react"],
    description: "مستخدم مؤقت بصلاحيات محدودة"
  },
  member: {
    nameAr: "عضو",
    color: "#10B981",
    hierarchy: 2,
    permissions: ["chat", "listen", "speak", "react", "upload"],
    description: "عضو مسجل بصلاحيات أساسية"
  },
  moderator: {
    nameAr: "مشرف",
    color: "#3B82F6",
    hierarchy: 3,
    permissions: ["chat", "listen", "speak", "react", "upload", "mute", "warn", "delete_messages"],
    description: "مشرف بصلاحيات إدارة المحتوى"
  },
  admin: {
    nameAr: "أدمن",
    color: "#8B5CF6",
    hierarchy: 4,
    permissions: ["chat", "listen", "speak", "react", "upload", "mute", "warn", "kick", "manage_speakers", "delete_messages"],
    description: "أدمن بصلاحيات إدارية متقدمة"
  },
  super_admin: {
    nameAr: "سوبر أدمن",
    color: "#EF4444",
    hierarchy: 5,
    permissions: ["chat", "listen", "speak", "react", "upload", "mute", "warn", "kick", "ban", "assign_roles", "manage_speakers", "delete_messages"],
    description: "سوبر أدمن بصلاحيات إدارية شاملة"
  },
  master: {
    nameAr: "ماستر",
    color: "#F59E0B",
    hierarchy: 6,
    permissions: ["all"],
    description: "مالك الغرفة بتحكم كامل"
  }
}

// دوال مساعدة محسنة
export function hasPermission(userRole: UserRole, permission: string): boolean {
  const rolePerms = ROLE_DEFINITIONS[userRole].permissions
  return rolePerms.includes("all") || rolePerms.includes(permission)
}

export function canManageUser(managerRole: UserRole, targetRole: UserRole): boolean {
  return ROLE_DEFINITIONS[managerRole].hierarchy > ROLE_DEFINITIONS[targetRole].hierarchy
}

export function getRoleDisplayName(role: UserRole): string {
  return ROLE_DEFINITIONS[role].nameAr
}

export function getRoleColor(role: UserRole): string {
  return ROLE_DEFINITIONS[role].color
}

export function validateRoomSettings(settings: RoomSettings, plan: RoomPlan): boolean {
  const planData = ROOM_PLANS.find(p => p.id === plan)
  if (!planData) return false

  // التحقق من الحد الأقصى للمستخدمين
  if (settings.maxParticipants > planData.maxUsers) {
    return false
  }

  // التحقق من الميزات المتاحة
  if (plan === "basic" && (settings.allowVideoChat || settings.allowFileSharing)) {
    return false
  }

  return true
}