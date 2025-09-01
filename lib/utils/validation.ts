// دوال التحقق من صحة البيانات
import { APP_CONFIG } from "@/lib/config/app"


// دوال التحقق المساعدة
export function validateUsername(username: string): { isValid: boolean; error?: string } {
  const { min, max } = APP_CONFIG.limits.usernameLength
  
  if (username.length < min) {
    return { isValid: false, error: `اسم المستخدم يجب أن يكون ${min} أحرف على الأقل` }
  }
  
  if (username.length > max) {
    return { isValid: false, error: `اسم المستخدم لا يجب أن يتجاوز ${max} حرف` }
  }
  
  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return { isValid: false, error: "اسم المستخدم يجب أن يحتوي على أحرف وأرقام فقط" }
  }
  
    return { isValid: true }
}

export function validateMessage(content: string): { isValid: boolean; error?: string } {
  if (!content.trim()) {
    return { isValid: false, error: "الرسالة لا يمكن أن تكون فارغة" }
  }
  
  if (content.length > APP_CONFIG.limits.messageLength) {
    return { isValid: false, error: `الرسالة لا يجب أن تتجاوز ${APP_CONFIG.limits.messageLength} حرف` }
  }
  
    return { isValid: true }
}

export function sanitizeMessage(content: string): string {
  // إزالة HTML tags
  const withoutHtml = content.replace(/<[^>]*>/g, '')
  
  // إزالة المسافات الزائدة
  const trimmed = withoutHtml.trim().replace(/\s+/g, ' ')
  
  // تحديد الطول
  return trimmed.substring(0, APP_CONFIG.limits.messageLength)
}

export function validateRoomName(name: string): { isValid: boolean; error?: string } {
  const { min, max } = APP_CONFIG.limits.roomNameLength
  
  if (name.length < min) {
    return { isValid: false, error: `اسم الغرفة يجب أن يكون ${min} أحرف على الأقل` }
  }
  
  if (name.length > max) {
    return { isValid: false, error: `اسم الغرفة لا يجب أن يتجاوز ${max} حرف` }
  }
  
    return { isValid: true }
}

// فلترة الكلمات غير المناسبة
const inappropriateWords = [
  // قائمة الكلمات المحظورة (يمكن توسيعها)
  "كلمة1", "كلمة2" // استبدل بالكلمات الفعلية
]

export function containsInappropriateContent(content: string): boolean {
  const lowerContent = content.toLowerCase()
  return inappropriateWords.some(word => lowerContent.includes(word))
}

export function filterInappropriateContent(content: string): string {
  let filtered = content
  inappropriateWords.forEach(word => {
    const regex = new RegExp(word, 'gi')
    filtered = filtered.replace(regex, '*'.repeat(word.length))
  })
  return filtered
}