// AI Behavior Analysis - TypeScript version
// This simulates the Python AI model logic for Next.js

export interface TypingData {
  intervals: number[]
  backspaces: number
}

export interface DeviceData {
  browser: string
  language: string
  platform: string
  timezone: string
  ip?: string
  country?: string
  city?: string
  isp?: string
  isVPN?: boolean
  isProxy?: boolean
}

export interface BehaviorData {
  clicksPerSecond: number
  navigationSpeed: number
  abnormalRepetitiveClicks: number
  suddenNavigationSpike: number
}

export interface AnalysisResult {
  typingScore: number
  deviceScore: number
  networkScore: number
  behaviorScore: number
  finalScore: number
  riskLevel: 'Low' | 'Medium' | 'High'
  reasoning: string[]
  networkInfo?: {
    ip: string
    country: string
    city: string
    isp: string
    isVPN: boolean
    isProxy: boolean
  }
}

// Browser mapping (same as Python)
const browserMapping: Record<string, number> = {
  chrome: 1,
  safari: 2,
  edge: 3,
  firefox: 4,
}

// Language mapping
const languageMapping: Record<string, number> = {
  en: 1,
  ar: 2,
}

// Platform mapping
const platformMapping: Record<string, number> = {
  MacIntel: 1,
  Win32: 2,
  Linux: 3,
  iPhone: 4,
  Android: 5,
}

// Timezone mapping
const timezoneMapping: Record<string, number> = {
  'Asia/Riyadh': 1,
  'Europe/London': 2,
  'America/New_York': 3,
}

// Simulate typing model analysis
function analyzeTyping(intervals: number[]): number {
  if (intervals.length === 0) return 0

  // Calculate mean interval
  const meanInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length

  // Simulate decision function (in real Python model, this uses trained model)
  // Lower intervals = faster typing = more familiar user
  // Higher intervals = slower typing = suspicious
  const normalizedScore = Math.max(-1, Math.min(1, (2000 - meanInterval) / 2000))

  return normalizedScore
}

// Simulate device model analysis
function analyzeDevice(device: DeviceData): number {
  const browser = browserMapping[device.browser.toLowerCase()] || 0
  const language = languageMapping[device.language.toLowerCase()] || 0
  const platform = platformMapping[device.platform] || 0
  const timezone = timezoneMapping[device.timezone] || 0

  // Simulate device model prediction
  // In real Python model, this uses trained model.predict_proba()
  // For now, we use heuristic: known device = lower risk
  let riskScore = 0

  // Known browser/platform combination = lower risk
  if (browser > 0 && platform > 0) riskScore -= 0.2

  // Known timezone (Riyadh) = lower risk
  if (timezone === 1) riskScore -= 0.3

  // Unknown combinations = higher risk
  if (browser === 0 || platform === 0) riskScore += 0.4

  // Convert to probability (0-1 range, inverted for risk)
  const deviceScore = Math.max(0, Math.min(1, 0.5 - riskScore))

  return deviceScore
}

// Analyze network/IP information
function analyzeNetwork(device: DeviceData): number {
  let networkScore = 0.5 // Default neutral score

  // VPN detection = higher risk
  if (device.isVPN) {
    networkScore -= 0.4
  }

  // Proxy detection = higher risk
  if (device.isProxy) {
    networkScore -= 0.3
  }

  // Known country (Saudi Arabia) = lower risk
  if (device.country === 'Saudi Arabia' || device.country === 'السعودية') {
    networkScore += 0.3
  } else if (device.country && device.country !== 'unknown') {
    // Other known countries = slightly lower risk
    networkScore += 0.1
  } else {
    // Unknown country = higher risk
    networkScore -= 0.2
  }

  // Known ISP = lower risk
  if (device.isp && device.isp !== 'unknown' && !device.isp.toLowerCase().includes('vpn')) {
    networkScore += 0.1
  }

  // Normalize to 0-1 range
  return Math.max(0, Math.min(1, networkScore))
}

// Analyze behavioral metrics
function analyzeBehavior(behavior: BehaviorData): number {
  let behaviorScore = 0.5 // Default neutral score

  // High clicks per second (> 5) = suspicious
  if (behavior.clicksPerSecond > 5) {
    behaviorScore -= 0.3
  } else if (behavior.clicksPerSecond > 3) {
    behaviorScore -= 0.15
  } else if (behavior.clicksPerSecond < 0.5) {
    // Very low clicks = also suspicious (bot-like)
    behaviorScore -= 0.1
  } else {
    // Normal range (0.5 - 3) = lower risk
    behaviorScore += 0.1
  }

  // Fast navigation (< 2 seconds between pages) = suspicious
  if (behavior.navigationSpeed < 2000) {
    behaviorScore -= 0.25
  } else if (behavior.navigationSpeed < 5000) {
    behaviorScore -= 0.1
  } else {
    // Normal navigation speed = lower risk
    behaviorScore += 0.1
  }

  // Abnormal repetitive clicks = high risk
  if (behavior.abnormalRepetitiveClicks > 0.5) {
    behaviorScore -= 0.4
  } else if (behavior.abnormalRepetitiveClicks > 0.2) {
    behaviorScore -= 0.2
  }

  // Sudden navigation spike = suspicious
  if (behavior.suddenNavigationSpike > 0.6) {
    behaviorScore -= 0.3
  } else if (behavior.suddenNavigationSpike > 0.3) {
    behaviorScore -= 0.15
  }

  // Normalize to 0-1 range (inverted: lower score = higher risk)
  return Math.max(0, Math.min(1, behaviorScore))
}

// Main analysis function
export function analyzeUserBehavior(
  typing: TypingData,
  device: DeviceData,
  behavior?: BehaviorData,
): AnalysisResult {
  const typingScore = analyzeTyping(typing.intervals)
  const deviceScore = analyzeDevice(device)
  const networkScore = analyzeNetwork(device)
  const behaviorScore = behavior ? analyzeBehavior(behavior) : 0.5 // Default if not provided

  // Final score with weights: 35% typing, 35% device, 30% behavior
  // Network is included in device score
  const finalScore = (typingScore * 0.35) + (deviceScore * 0.35) + (behaviorScore * 0.30)

  // Risk level determination with clear threshold
  // Convert finalScore (0-1) to risk level
  // Higher score = lower risk, Lower score = higher risk
  let riskLevel: 'Low' | 'Medium' | 'High'
  if (finalScore > 0.65) {
    riskLevel = 'Low'
  } else if (finalScore > 0.35) {
    riskLevel = 'Medium'
  } else {
    riskLevel = 'High'
  }

  // Generate reasoning
  const reasoning: string[] = []
  if (typing.intervals.length === 0) {
    reasoning.push('لا توجد بيانات كتابة كافية للتحليل')
  } else if (typingScore < -0.1) {
    reasoning.push('نمط الكتابة يختلف عن السلوك المعتاد')
  }

  if (deviceScore < 0.3) {
    reasoning.push('الجهاز أو المتصفح غير معروف')
  }

  if (!timezoneMapping[device.timezone]) {
    reasoning.push('الموقع الجغرافي غير معتاد')
  }

  // Network-related reasoning
  if (device.isVPN) {
    reasoning.push('تم رصد استخدام VPN - قد يشير إلى محاولة إخفاء الموقع')
  }

  if (device.isProxy) {
    reasoning.push('تم رصد استخدام Proxy - قد يشير إلى نشاط مشبوه')
  }

  if (device.country && device.country !== 'Saudi Arabia' && device.country !== 'السعودية' && device.country !== 'unknown') {
    reasoning.push(`الموقع الجغرافي: ${device.country} - يختلف عن الموقع المعتاد`)
  }

  if (reasoning.length === 0) {
    reasoning.push('جميع المؤشرات ضمن النطاق الطبيعي')
  }

  // Add behavioral reasoning
  if (behavior) {
    if (behavior.clicksPerSecond > 5) {
      reasoning.push(`معدل نقرات عالي جداً: ${behavior.clicksPerSecond.toFixed(2)} نقرات/ثانية`)
    }
    if (behavior.navigationSpeed < 2000) {
      reasoning.push(`سرعة تنقل غير طبيعية: ${(behavior.navigationSpeed / 1000).toFixed(1)} ثانية بين الصفحات`)
    }
    if (behavior.abnormalRepetitiveClicks > 0.5) {
      reasoning.push('نمط نقرات متكرر غير طبيعي')
    }
    if (behavior.suddenNavigationSpike > 0.6) {
      reasoning.push('زيادة مفاجئة في سرعة التنقل')
    }
  }

  return {
    typingScore,
    deviceScore,
    networkScore,
    behaviorScore,
    finalScore,
    riskLevel,
    reasoning,
    networkInfo: device.ip ? {
      ip: device.ip,
      country: device.country || 'unknown',
      city: device.city || 'unknown',
      isp: device.isp || 'unknown',
      isVPN: device.isVPN || false,
      isProxy: device.isProxy || false,
    } : undefined,
  }
}

// Note: captureDeviceInfo has been moved to lib/ai/deviceCapture.ts
// to avoid server-side import issues

