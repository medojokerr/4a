// إعدادات التطبيق المركزية
export const APP_CONFIG = {
  name: "لقاء",
  version: "1.0.0",
  description: "تطبيق الدردشة الاجتماعي الأول في العالم العربي",
  
  // إعدادات الاتصال
  websocket: {
    url: process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080",
    reconnectAttempts: 5,
    reconnectDelay: 1000
  },
  
  // إعدادات WebRTC
  webrtc: {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" }
    ],
    audioConstraints: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    },
    videoConstraints: {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      frameRate: { ideal: 30 }
    }
  },
  
  // حدود التطبيق
  limits: {
    messageLength: 500,
    usernameLength: { min: 3, max: 20 },
    displayNameLength: { min: 2, max: 30 },
    roomNameLength: { min: 3, max: 50 },
    roomDescriptionLength: 200,
    guestSessionDuration: 24 * 60 * 60 * 1000, // 24 ساعة
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: [
      "image/jpeg",
      "image/png", 
      "image/gif",
      "image/webp",
      "application/pdf",
      "text/plain"
    ]
  },
  
  // إعدادات الأمان
  security: {
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 دقيقة
    sessionTimeout: 7 * 24 * 60 * 60 * 1000, // 7 أيام
    passwordMinLength: 8,
    requireSpecialChars: true
  },
  
  // البلدان المدعومة
  supportedCountries: [
    { code: "SA", name: "السعودية", flag: "🇸🇦" },
    { code: "AE", name: "الإمارات", flag: "🇦🇪" },
    { code: "EG", name: "مصر", flag: "🇪🇬" },
    { code: "JO", name: "الأردن", flag: "🇯🇴" },
    { code: "LB", name: "لبنان", flag: "🇱🇧" },
    { code: "MA", name: "المغرب", flag: "🇲🇦" },
    { code: "TN", name: "تونس", flag: "🇹🇳" },
    { code: "DZ", name: "الجزائر", flag: "🇩🇿" },
    { code: "OTHER", name: "أخرى", flag: "🌍" }
  ]
} as const

export const FEATURE_FLAGS = {
  enableVideoChat: true,
  enableFileSharing: true,
  enableGifts: true,
  enableScreenShare: true,
  enableRecording: false,
  enableAI: false,
  enableMobileApp: false
} as const