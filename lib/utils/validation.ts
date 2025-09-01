// دوال التحقق من صحة البيانات
import { z } from "zod"

// مخططات التحقق
export const userSchema = z.object({
  username: z.string()
    .min(3, "اسم المستخدم يجب أن يكون 3 أحرف على الأقل")
    .max(20, "اسم المستخدم لا يجب أن يتجاوز 20 حرف")
    .regex(/^[a-zA-Z0-9_]+$/, "اسم المستخدم يجب أن يحتوي على أحرف وأرقام فقط"),
  
  displayName: z.string()
    .min(2, "الاسم المعروض يجب أن يكون حرفين على الأقل")
    .max(30, "الاسم المعروض لا يجب أن يتجاوز 30 حرف"),
  
  email: z.string()
    .email("البريد الإلكتروني غير صحيح")
    .optional(),
  
  country: z.string()
    .min(2, "اختر البلد")
    .optional()
})

export const roomSchema = z.object({
  name: z.string()
    .min(3, "اسم الغرفة يجب أن يكون 3 أحرف على الأقل")
    .max(50, "اسم الغرفة لا يجب أن يتجاوز 50 حرف"),
  
  description: z.string()
    .max(200, "الوصف لا يجب أن يتجاوز 200 حرف")
    .optional(),
  
  plan: z.enum(["basic", "silver", "gold", "premium"]),
  
  maxUsers: z.number()
    .min(1, "يجب أن يكون هناك مستخدم واحد على الأقل")
    .max(1000, "الحد الأقصى 1000 مستخدم")
})

export const messageSchema = z.object({
  content: z.string()
    .min(1, "الرسالة لا يمكن أن تكون فارغة")
    .max(500, "الرسالة لا يجب أن تتجاوز 500 حرف"),
  
  type: z.enum(["text", "system", "reaction"]).default("text")
})

// دوال التحقق المساعدة
export function validateUsername(username: string): { isValid: boolean; error?: string } {
  try {
    userSchema.pick({ username: true }).parse({ username })
    return { isValid: true }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, error: error.errors[0].message }
    }
    return { isValid: false, error: "خطأ في التحقق" }
  }
}

export function validateMessage(content: string): { isValid: boolean; error?: string } {
  try {
    messageSchema.parse({ content })
    return { isValid: true }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, error: error.errors[0].message }
    }
    return { isValid: false, error: "خطأ في التحقق" }
  }
}

export function sanitizeMessage(content: string): string {
  // إزالة HTML tags
  const withoutHtml = content.replace(/<[^>]*>/g, '')
  
  // إزالة المسافات الزائدة
  const trimmed = withoutHtml.trim().replace(/\s+/g, ' ')
  
  // تحديد الطول
  return trimmed.substring(0, 500)
}

export function validateRoomName(name: string): { isValid: boolean; error?: string } {
  try {
    roomSchema.pick({ name: true }).parse({ name })
    return { isValid: true }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { isValid: false, error: error.errors[0].message }
    }
    return { isValid: false, error: "خطأ في التحقق" }
  }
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