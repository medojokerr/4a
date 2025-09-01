// نظام معالجة الأخطاء المحسن
export class ErrorHandler {
  private static instance: ErrorHandler
  private errorLog: Array<{
    id: string
    message: string
    stack?: string
    timestamp: Date
    userId?: string
    roomId?: string
    severity: 'low' | 'medium' | 'high' | 'critical'
  }> = []

  static getInstance(): ErrorHandler {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler()
    }
    return ErrorHandler.instance
  }

  // تسجيل الأخطاء
  logError(
    error: Error | string,
    context?: {
      userId?: string
      roomId?: string
      action?: string
      severity?: 'low' | 'medium' | 'high' | 'critical'
    }
  ) {
    const errorEntry = {
      id: Date.now().toString(),
      message: typeof error === 'string' ? error : error.message,
      stack: typeof error === 'object' ? error.stack : undefined,
      timestamp: new Date(),
      userId: context?.userId,
      roomId: context?.roomId,
      severity: context?.severity || 'medium'
    }

    this.errorLog.push(errorEntry)
    
    // الاحتفاظ بآخر 1000 خطأ فقط
    if (this.errorLog.length > 1000) {
      this.errorLog.shift()
    }

    // طباعة الخطأ في وضع التطوير
    if (process.env.NODE_ENV === 'development') {
      console.error('[Leqaa Error]', errorEntry)
    }

    // إرسال الأخطاء الحرجة للمراقبة
    if (errorEntry.severity === 'critical') {
      this.reportCriticalError(errorEntry)
    }
  }

  private reportCriticalError(error: any) {
    // في الإنتاج، يمكن إرسال الأخطاء لخدمة مراقبة مثل Sentry
    console.error('[CRITICAL ERROR]', error)
  }

  // الحصول على الأخطاء الأخيرة
  getRecentErrors(limit: number = 50) {
    return this.errorLog
      .slice(-limit)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  // تنظيف سجل الأخطاء
  clearErrorLog() {
    this.errorLog = []
  }

  // إحصائيات الأخطاء
  getErrorStats() {
    const total = this.errorLog.length
    const severityCount = this.errorLog.reduce((acc, error) => {
      acc[error.severity] = (acc[error.severity] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const last24Hours = this.errorLog.filter(
      error => Date.now() - error.timestamp.getTime() < 24 * 60 * 60 * 1000
    ).length

    return {
      total,
      last24Hours,
      severityBreakdown: severityCount
    }
  }
}

// دوال معالجة الأخطاء المساعدة
export function handleAsyncError<T>(
  promise: Promise<T>,
  context?: { userId?: string; roomId?: string; action?: string }
): Promise<[T | null, Error | null]> {
  return promise
    .then<[T, null]>((data: T) => [data, null])
    .catch<[null, Error]>((error: Error) => {
      ErrorHandler.getInstance().logError(error, {
        ...context,
        severity: 'medium'
      })
      return [null, error]
    })
}

export function withErrorBoundary<T extends (...args: any[]) => any>(
  fn: T,
  fallback?: (...args: Parameters<T>) => ReturnType<T>
): T {
  return ((...args: Parameters<T>) => {
    try {
      return fn(...args)
    } catch (error) {
      ErrorHandler.getInstance().logError(error as Error, {
        severity: 'high'
      })
      
      if (fallback) {
        return fallback(...args)
      }
      
      throw error
    }
  }) as T
}

// رسائل خطأ مترجمة
export const ERROR_MESSAGES = {
  NETWORK_ERROR: "خطأ في الاتصال بالشبكة",
  AUTHENTICATION_FAILED: "فشل في المصادقة",
  PERMISSION_DENIED: "ليس لديك صلاحية لهذا الإجراء",
  ROOM_NOT_FOUND: "الغرفة غير موجودة",
  USER_NOT_FOUND: "المستخدم غير موجود",
  INVALID_INPUT: "البيانات المدخلة غير صحيحة",
  SERVER_ERROR: "خطأ في الخادم",
  RATE_LIMITED: "تم تجاوز الحد المسموح من الطلبات",
  ROOM_FULL: "الغرفة ممتلئة",
  BANNED_USER: "تم حظرك من هذه الغرفة",
  MAINTENANCE_MODE: "التطبيق في وضع الصيانة"
} as const

export function getErrorMessage(errorCode: keyof typeof ERROR_MESSAGES): string {
  return ERROR_MESSAGES[errorCode] || "حدث خطأ غير متوقع"
}

export const errorHandler = ErrorHandler.getInstance()