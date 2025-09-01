import { validateUsername, validateMessage, sanitizeMessage, validateRoomName } from '@/lib/utils/validation'

describe('Validation Utils', () => {
  describe('validateUsername', () => {
    it('should accept valid usernames', () => {
      expect(validateUsername('ahmed123')).toEqual({ isValid: true })
      expect(validateUsername('user_name')).toEqual({ isValid: true })
    })

    it('should reject invalid usernames', () => {
      expect(validateUsername('ab')).toEqual({ 
        isValid: false, 
        error: 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل' 
      })
      expect(validateUsername('user@name')).toEqual({ 
        isValid: false, 
        error: 'اسم المستخدم يجب أن يحتوي على أحرف وأرقام فقط' 
      })
    })
  })

  describe('validateMessage', () => {
    it('should accept valid messages', () => {
      expect(validateMessage('مرحباً بالجميع')).toEqual({ isValid: true })
    })

    it('should reject empty messages', () => {
      expect(validateMessage('')).toEqual({ 
        isValid: false, 
        error: 'الرسالة لا يمكن أن تكون فارغة' 
      })
    })

    it('should reject very long messages', () => {
      const longMessage = 'أ'.repeat(501)
      expect(validateMessage(longMessage)).toEqual({ 
        isValid: false, 
        error: 'الرسالة لا يجب أن تتجاوز 500 حرف' 
      })
    })
  })

  describe('sanitizeMessage', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeMessage('<script>alert("test")</script>مرحباً')).toBe('مرحباً')
    })

    it('should trim whitespace', () => {
      expect(sanitizeMessage('  مرحباً  ')).toBe('مرحباً')
    })

    it('should limit length', () => {
      const longMessage = 'أ'.repeat(600)
      expect(sanitizeMessage(longMessage)).toHaveLength(500)
    })
  })
})