// أدوات تحسين الأداء
export class PerformanceMonitor {
  private static instance: PerformanceMonitor
  private metrics: Map<string, number[]> = new Map()

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor()
    }
    return PerformanceMonitor.instance
  }

  // قياس وقت تنفيذ العمليات
  measureTime<T>(operation: string, fn: () => T): T {
    const start = performance.now()
    const result = fn()
    const end = performance.now()
    
    this.recordMetric(operation, end - start)
    return result
  }

  // قياس وقت تنفيذ العمليات غير المتزامنة
  async measureAsyncTime<T>(operation: string, fn: () => Promise<T>): Promise<T> {
    const start = performance.now()
    const result = await fn()
    const end = performance.now()
    
    this.recordMetric(operation, end - start)
    return result
  }

  private recordMetric(operation: string, time: number) {
    if (!this.metrics.has(operation)) {
      this.metrics.set(operation, [])
    }
    
    const times = this.metrics.get(operation)!
    times.push(time)
    
    // الاحتفاظ بآخر 100 قياس فقط
    if (times.length > 100) {
      times.shift()
    }
  }

  // الحصول على إحصائيات الأداء
  getMetrics(operation: string) {
    const times = this.metrics.get(operation) || []
    if (times.length === 0) return null

    const sorted = [...times].sort((a, b) => a - b)
    return {
      count: times.length,
      average: times.reduce((a, b) => a + b, 0) / times.length,
      median: sorted[Math.floor(sorted.length / 2)],
      min: Math.min(...times),
      max: Math.max(...times),
      p95: sorted[Math.floor(sorted.length * 0.95)]
    }
  }

  // تصدير جميع الإحصائيات
  getAllMetrics() {
    const result: Record<string, any> = {}
    this.metrics.forEach((times, operation) => {
      result[operation] = this.getMetrics(operation)
    })
    return result
  }
}

// دوال تحسين الأداء
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// تحسين الصور
export function optimizeImageUrl(url: string, width?: number, height?: number): string {
  if (!url) return ""
  
  // إذا كانت صورة من Pexels أو مصدر خارجي
  if (url.includes('pexels.com') || url.includes('unsplash.com')) {
    const params = new URLSearchParams()
    if (width) params.set('w', width.toString())
    if (height) params.set('h', height.toString())
    params.set('auto', 'format,compress')
    params.set('q', '80')
    
    return `${url}?${params.toString()}`
  }
  
  return url
}

// تحسين تحميل المكونات
export function lazyImport<T extends Record<string, any>>(
  factory: () => Promise<T>
): Promise<T> {
  return factory()
}

// مراقبة استخدام الذاكرة
export function getMemoryUsage() {
  if (typeof window !== 'undefined' && 'memory' in performance) {
    const memory = (performance as any).memory
    return {
      used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
      total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
      limit: Math.round(memory.jsHeapSizeLimit / 1024 / 1024)
    }
  }
  return null
}

// تنظيف الذاكرة
export function cleanupUnusedResources() {
  // تنظيف event listeners غير المستخدمة
  if (typeof window !== 'undefined') {
    // إزالة listeners قديمة
    const events = ['resize', 'scroll', 'click']
    events.forEach(event => {
      const listeners = (window as any)._eventListeners?.[event] || []
      listeners.forEach((listener: any) => {
        if (listener.cleanup) {
          listener.cleanup()
        }
      })
    })
  }
}

export const performanceMonitor = PerformanceMonitor.getInstance()