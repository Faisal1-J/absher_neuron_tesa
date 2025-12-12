'use client'

import { useMemo, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import {
  getThreatLevel,
  setThreatLevel,
  setCitizenMonitorFlag,
  ThreatLevel,
} from '@/lib/auth'
import { HiCheckCircle, HiOutlineExclamation, HiRefresh } from 'react-icons/hi'
import { analyzeUserBehavior, TypingData, DeviceData } from '@/lib/ai/analyzeBehavior'
import { fetchNetworkInfo } from '@/lib/ai/deviceCapture'

// Dynamic import for browser-only functions
const getDeviceInfo = (): DeviceData => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      browser: 'unknown',
      language: 'en',
      platform: 'unknown',
      timezone: 'UTC',
    }
  }

  const userAgent = navigator.userAgent.toLowerCase()
  let browser = 'unknown'

  if (userAgent.includes('chrome') && !userAgent.includes('edge')) {
    browser = 'chrome'
  } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
    browser = 'safari'
  } else if (userAgent.includes('edge')) {
    browser = 'edge'
  } else if (userAgent.includes('firefox')) {
    browser = 'firefox'
  }

  try {
    return {
      browser,
      language: navigator.language ? navigator.language.split('-')[0] : 'en',
      platform: navigator.platform || 'unknown',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }
  } catch (e) {
    return {
      browser: 'unknown',
      language: 'en',
      platform: 'unknown',
      timezone: 'UTC',
    }
  }
}

const verificationSteps = [
  {
    id: 'device',
    title: 'التحقق من الجهاز الموثوق',
    description: 'مطابقة بصمة الجهاز مع الأجهزة المسجلة سابقاً.',
    icon: '💻',
  },
  {
    id: 'bio',
    title: 'التحقق ببصمة الوجه (Face ID)',
    description: 'مسح الوجه عبر الكاميرا للمطابقة مع البيانات المسجلة.',
    icon: '👤',
  },
  {
    id: 'location',
    title: 'التحقق من الموقع الجغرافي',
    description: 'تحليل الموقع الحالي ومقارنته بالمواقع الموثوقة للحساب.',
    icon: '📍',
  },
]

const levelCopy: Record<ThreatLevel, { title: string; tone: string; bg: string }> = {
  LOW: { title: 'الوضع آمن', tone: 'text-green-700', bg: 'bg-green-50' },
  MEDIUM: { title: 'حسابك تحت مراقبة أمان', tone: 'text-yellow-700', bg: 'bg-yellow-50' },
  HIGH: { title: 'تم تعليق العمليات مؤقتًا', tone: 'text-red-700', bg: 'bg-red-50' },
}

const sessionSignals = {
  currentDevice: 'Windows • Chrome 124 (جهاز غير مسجل)',
  currentLocation: 'برلين، ألمانيا',
  lastKnownDevice: 'iPhone • Safari (جهاز موثوق)',
  lastKnownLocation: 'الرياض، السعودية',
  travelTime: '8 دقائق بين آخر نشاط والموقع الحالي',
  riskReasons: [
    'اختلاف في الموقع الجغرافي بمسافة تتجاوز 4200 كم خلال أقل من 10 دقائق.',
    'الجهاز الحالي لم يُستخدم من قبل للوصول إلى الحساب.',
    'سرعة الكتابة ونمط المؤشر لا يطابق الهوية السلوكية بنسبة 68٪.',
  ],
}

function SecurityCheckContent() {
  const router = useRouter()
  const [processingStep, setProcessingStep] = useState<string | null>(null)
  const [stepState, setStepState] = useState<Record<string, boolean>>({})
  const [threatLevel, setLevel] = useState<ThreatLevel>(() => getThreatLevel())
  const [aiAnalysis, setAiAnalysis] = useState<{
    typingScore: number
    deviceScore: number
    networkScore: number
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
  } | null>(null)
  const [faceIdVerified, setFaceIdVerified] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(true)
  const [deviceInfo, setDeviceInfo] = useState<DeviceData | null>(null)

  // Run AI analysis on mount
  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      setIsAnalyzing(false)
      return
    }
    
    const runAnalysis = async () => {
      try {
        setIsAnalyzing(true)
        
        // Capture device info (only in browser)
        let device: DeviceData
        try {
          device = getDeviceInfo()
          
          // Fetch network/IP information
          const networkInfo = await fetchNetworkInfo()
          device = { ...device, ...networkInfo }
          
          setDeviceInfo(device)
        } catch (e) {
          console.error('Error getting device info:', e)
          device = {
            browser: 'unknown',
            language: 'en',
            platform: 'unknown',
            timezone: 'UTC',
          }
          setDeviceInfo(device)
        }
        
        // Get typing data from localStorage (captured during login)
        let intervals: number[] = []
        try {
          const storedTyping = localStorage.getItem('absher-typing-data')
          if (storedTyping) {
            intervals = JSON.parse(storedTyping)
          }
        } catch (e) {
          console.error('Failed to parse typing data', e)
        }
        
        // If no typing data, use suspicious pattern for demo
        if (intervals.length === 0) {
          intervals = [2500, 3200, 1800, 4500, 2100, 3800] // Slower typing = suspicious
        }
        
        const typing: TypingData = {
          intervals,
          backspaces: 3,
        }
        
        // Run analysis
        const result = analyzeUserBehavior(typing, device)
        setAiAnalysis(result)
        
        // Update threat level based on AI result
        const mappedLevel: ThreatLevel = 
          result.riskLevel === 'Low' ? 'LOW' :
          result.riskLevel === 'Medium' ? 'MEDIUM' : 'HIGH'
        
        setLevel(mappedLevel)
        setThreatLevel(mappedLevel)
      } catch (error) {
        console.error('Analysis error:', error)
        // Fallback: set default analysis
        setAiAnalysis({
          typingScore: -0.5,
          deviceScore: 0.2,
          networkScore: 0.3,
          finalScore: -0.15,
          riskLevel: 'High',
          reasoning: ['حدث خطأ في التحليل', 'يرجى المحاولة مرة أخرى'],
        })
      } finally {
        setIsAnalyzing(false)
      }
    }
    
    // Small delay to ensure component is mounted
    const timer = setTimeout(runAnalysis, 100)
    return () => clearTimeout(timer)
  }, [])

  const completedAll = useMemo(
    () => verificationSteps.every((step) => stepState[step.id]),
    [stepState],
  )

  const handleStep = (id: string) => {
    if (processingStep || stepState[id]) return
    
    // Special handling for Face ID
    if (id === 'bio') {
      handleFaceIdVerification()
      return
    }
    
    setProcessingStep(id)
    setTimeout(() => {
      setStepState((prev) => ({ ...prev, [id]: true }))
      setProcessingStep(null)
      if (id === 'device') {
        setLevel('MEDIUM')
        setThreatLevel('MEDIUM')
      }
    }, 900)
  }

  const handleFaceIdVerification = () => {
    setProcessingStep('bio')
    
    // Simulate Face ID verification
    setTimeout(() => {
      setFaceIdVerified(true)
      setStepState((prev) => ({ ...prev, bio: true }))
      setProcessingStep(null)
      // Face ID verification reduces threat level
      if (threatLevel === 'HIGH') {
        setLevel('MEDIUM')
        setThreatLevel('MEDIUM')
      }
    }, 2000) // Simulate 2 seconds for Face ID scan
  }

  const handleSuccess = () => {
    setThreatLevel('LOW')
    setCitizenMonitorFlag(true)
    router.push('/citizen-dashboard')
  }

  const handleFailure = () => {
    setThreatLevel('HIGH')
    router.push('/access-denied')
  }

  const activeLevel = levelCopy[threatLevel]

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-6">
          <div className="flex items-start gap-3 text-red-600">
            <HiOutlineExclamation className="text-3xl flex-shrink-0" />
            <div>
              <p className="font-bold text-lg">⚠️ تم رصد نشاط غير مألوف على حسابك</p>
              <p className="text-sm text-gray-600">
                تم إيقاف جميع العمليات مؤقتًا حتى يتم التأكد من هويتك. الرجاء إتمام الخطوات
                التالية.
              </p>
            </div>
          </div>
          <div className={`mt-4 rounded-xl p-4 flex items-center gap-3 ${activeLevel.bg}`}>
            <HiCheckCircle className={`${activeLevel.tone} text-2xl`} />
            <div>
              <p className={`font-semibold ${activeLevel.tone}`}>{activeLevel.title}</p>
              <p className="text-sm text-gray-600">
                يتم تحديث مؤشر التهديد لحظيًا بناءً على خطوات التحقق التي تكملها.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow border border-gray-100 p-5 space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">تحليل الجلسة الحالي</h3>
            <p className="text-sm text-gray-600">يتم جمع البيانات فعلياً وإرسالها لمحرك Absher Neuron:</p>
            {isAnalyzing ? (
              <div className="mt-3 text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-xs text-primary">🔄 جارٍ تحليل السلوك عبر AI...</p>
              </div>
            ) : aiAnalysis && deviceInfo ? (
              <div className="space-y-3 mt-2">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-600 mb-2">📊 البيانات المجمعة:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• الجهاز: <span className="font-semibold">{deviceInfo.browser}</span> على <span className="font-semibold">{deviceInfo.platform}</span></li>
                    <li>• الموقع: <span className="font-semibold">{deviceInfo.timezone}</span></li>
                    <li>• اللغة: <span className="font-semibold">{deviceInfo.language}</span></li>
                  </ul>
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs font-semibold text-blue-700 mb-2">🤖 نتائج تحليل AI:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• نقاط الكتابة: <span className={`font-bold ${aiAnalysis.typingScore > 0 ? 'text-green-600' : aiAnalysis.typingScore > -0.1 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.typingScore.toFixed(3)}</span> {aiAnalysis.typingScore > 0 ? '✅ طبيعي' : aiAnalysis.typingScore > -0.1 ? '⚠️ مشبوه' : '❌ خطير'}</li>
                    <li>• نقاط الجهاز: <span className={`font-bold ${aiAnalysis.deviceScore > 0.5 ? 'text-green-600' : aiAnalysis.deviceScore > 0.3 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.deviceScore.toFixed(3)}</span> {aiAnalysis.deviceScore > 0.5 ? '✅ موثوق' : aiAnalysis.deviceScore > 0.3 ? '⚠️ غير معروف' : '❌ مشبوه'}</li>
                    <li>• نقاط الشبكة/IP: <span className={`font-bold ${aiAnalysis.networkScore > 0.5 ? 'text-green-600' : aiAnalysis.networkScore > 0.3 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.networkScore.toFixed(3)}</span> {aiAnalysis.networkScore > 0.5 ? '✅ آمن' : aiAnalysis.networkScore > 0.3 ? '⚠️ مشبوه' : '❌ خطير'}</li>
                    <li>• النقاط النهائية: <span className={`font-bold text-lg ${aiAnalysis.finalScore >= 0.2 ? 'text-green-600' : aiAnalysis.finalScore >= -0.1 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.finalScore.toFixed(3)}</span></li>
                    <li>• مستوى المخاطر: <span className={`font-bold text-lg ${aiAnalysis.riskLevel === 'Low' ? 'text-green-600' : aiAnalysis.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'}`}>
                      {aiAnalysis.riskLevel === 'Low' ? '🟢 منخفض' : aiAnalysis.riskLevel === 'Medium' ? '🟡 متوسط' : '🔴 عالي'}
                    </span></li>
                  </ul>
                </div>
                {aiAnalysis.networkInfo && (
                  <div className="bg-purple-50 rounded-lg p-3 mt-2">
                    <p className="text-xs font-semibold text-purple-700 mb-2">🌐 معلومات الشبكة/IP:</p>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• IP Address: <span className="font-semibold">{aiAnalysis.networkInfo.ip}</span></li>
                      <li>• البلد: <span className="font-semibold">{aiAnalysis.networkInfo.country}</span></li>
                      <li>• المدينة: <span className="font-semibold">{aiAnalysis.networkInfo.city}</span></li>
                      <li>• مزود الخدمة: <span className="font-semibold">{aiAnalysis.networkInfo.isp}</span></li>
                      {aiAnalysis.networkInfo.isVPN && <li>• ⚠️ VPN: <span className="font-bold text-red-600">مكتشف</span></li>}
                      {aiAnalysis.networkInfo.isProxy && <li>• ⚠️ Proxy: <span className="font-bold text-red-600">مكتشف</span></li>}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1 mt-2">
                <li>الجهاز الحالي: {sessionSignals.currentDevice}</li>
                <li>الموقع الحالي: {sessionSignals.currentLocation}</li>
                <li>آخر جهاز موثوق: {sessionSignals.lastKnownDevice}</li>
                <li>آخر موقع معروف: {sessionSignals.lastKnownLocation}</li>
                <li>زمن السفر غير المنطقي: {sessionSignals.travelTime}</li>
              </ul>
            )}
          </div>
          <div className="bg-white rounded-2xl shadow border border-red-100 p-5">
            <h3 className="text-lg font-semibold text-red-700 mb-2">لماذا تم تفعيل التحقق؟</h3>
            {isAnalyzing ? (
              <p className="text-sm text-gray-600">جارٍ تحليل البيانات...</p>
            ) : aiAnalysis ? (
              <>
                <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
                  {aiAnalysis.reasoning.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
                <p className="text-xs text-gray-500 mt-3">
                  هذه المؤشرات قادمة من محرك AI للتحليل السلوكي، وليست نصوصاً ثابتة. يتم تحديثها عند كل محاولة
                  دخول بناءً على نماذج مدربة.
                </p>
              </>
            ) : (
              <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
                {sessionSignals.riskReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {verificationSteps.map((step) => (
            <button
              key={step.id}
              onClick={() => handleStep(step.id)}
              disabled={!!processingStep || stepState[step.id]}
              className={`text-right rounded-2xl border p-4 shadow-sm transition relative ${
                stepState[step.id]
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-gray-200 bg-white hover:border-primary'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{step.icon}</span>
                <p className="font-semibold text-lg flex-1">{step.title}</p>
              </div>
              <p className="text-sm text-gray-600">{step.description}</p>
              {processingStep === step.id && step.id === 'bio' && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <p className="text-xs text-primary text-center">🔍 جارٍ مسح الوجه...</p>
                  <p className="text-xs text-gray-500 text-center">يرجى النظر إلى الكاميرا</p>
                </div>
              )}
              {processingStep === step.id && step.id !== 'bio' && (
                <p className="text-xs text-primary mt-2">جارٍ التحقق...</p>
              )}
              {stepState[step.id] && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-green-600 text-xl">✓</span>
                  <p className="text-xs text-green-700">تم التحقق من هذه الخطوة</p>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow p-6 space-y-4 border border-gray-100">
          <p className="text-gray-700">
            أكمل الخطوات الثلاث قبل الاستمرار. يمكنك أيضًا إعادة تشغيل الفحص إذا لاحظت نشاطاً غير
            عادي.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSuccess}
              disabled={!completedAll}
              className="flex-1 min-w-[200px] bg-primary text-white rounded-xl py-3 font-semibold shadow disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إنهاء التحقق والانتقال للخدمات
            </button>
            <button
              onClick={handleFailure}
              className="flex-1 min-w-[200px] border border-red-300 text-red-600 rounded-xl py-3 font-semibold hover:bg-red-50 transition"
            >
              فشل التحقق
            </button>
            <button
              onClick={() => {
                setStepState({})
                setThreatLevel('HIGH')
                setLevel('HIGH')
              }}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              <HiRefresh />
              إعادة خطوات التحقق
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SecurityCheckPage() {
  return (
    <ProtectedRoute requiredRole="citizen">
      <SecurityCheckContent />
    </ProtectedRoute>
  )
}


import { useMemo, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ProtectedRoute from '@/components/ProtectedRoute'
import {
  getThreatLevel,
  setThreatLevel,
  setCitizenMonitorFlag,
  ThreatLevel,
} from '@/lib/auth'
import { HiCheckCircle, HiOutlineExclamation, HiRefresh } from 'react-icons/hi'
import { analyzeUserBehavior, TypingData, DeviceData } from '@/lib/ai/analyzeBehavior'
import { fetchNetworkInfo } from '@/lib/ai/deviceCapture'

// Dynamic import for browser-only functions
const getDeviceInfo = (): DeviceData => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      browser: 'unknown',
      language: 'en',
      platform: 'unknown',
      timezone: 'UTC',
    }
  }

  const userAgent = navigator.userAgent.toLowerCase()
  let browser = 'unknown'

  if (userAgent.includes('chrome') && !userAgent.includes('edge')) {
    browser = 'chrome'
  } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
    browser = 'safari'
  } else if (userAgent.includes('edge')) {
    browser = 'edge'
  } else if (userAgent.includes('firefox')) {
    browser = 'firefox'
  }

  try {
    return {
      browser,
      language: navigator.language ? navigator.language.split('-')[0] : 'en',
      platform: navigator.platform || 'unknown',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    }
  } catch (e) {
    return {
      browser: 'unknown',
      language: 'en',
      platform: 'unknown',
      timezone: 'UTC',
    }
  }
}

const verificationSteps = [
  {
    id: 'device',
    title: 'التحقق من الجهاز الموثوق',
    description: 'مطابقة بصمة الجهاز مع الأجهزة المسجلة سابقاً.',
    icon: '💻',
  },
  {
    id: 'bio',
    title: 'التحقق ببصمة الوجه (Face ID)',
    description: 'مسح الوجه عبر الكاميرا للمطابقة مع البيانات المسجلة.',
    icon: '👤',
  },
  {
    id: 'location',
    title: 'التحقق من الموقع الجغرافي',
    description: 'تحليل الموقع الحالي ومقارنته بالمواقع الموثوقة للحساب.',
    icon: '📍',
  },
]

const levelCopy: Record<ThreatLevel, { title: string; tone: string; bg: string }> = {
  LOW: { title: 'الوضع آمن', tone: 'text-green-700', bg: 'bg-green-50' },
  MEDIUM: { title: 'حسابك تحت مراقبة أمان', tone: 'text-yellow-700', bg: 'bg-yellow-50' },
  HIGH: { title: 'تم تعليق العمليات مؤقتًا', tone: 'text-red-700', bg: 'bg-red-50' },
}

const sessionSignals = {
  currentDevice: 'Windows • Chrome 124 (جهاز غير مسجل)',
  currentLocation: 'برلين، ألمانيا',
  lastKnownDevice: 'iPhone • Safari (جهاز موثوق)',
  lastKnownLocation: 'الرياض، السعودية',
  travelTime: '8 دقائق بين آخر نشاط والموقع الحالي',
  riskReasons: [
    'اختلاف في الموقع الجغرافي بمسافة تتجاوز 4200 كم خلال أقل من 10 دقائق.',
    'الجهاز الحالي لم يُستخدم من قبل للوصول إلى الحساب.',
    'سرعة الكتابة ونمط المؤشر لا يطابق الهوية السلوكية بنسبة 68٪.',
  ],
}

function SecurityCheckContent() {
  const router = useRouter()
  const [processingStep, setProcessingStep] = useState<string | null>(null)
  const [stepState, setStepState] = useState<Record<string, boolean>>({})
  const [threatLevel, setLevel] = useState<ThreatLevel>(() => getThreatLevel())
  const [aiAnalysis, setAiAnalysis] = useState<{
    typingScore: number
    deviceScore: number
    networkScore: number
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
  } | null>(null)
  const [faceIdVerified, setFaceIdVerified] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(true)
  const [deviceInfo, setDeviceInfo] = useState<DeviceData | null>(null)

  // Run AI analysis on mount
  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      setIsAnalyzing(false)
      return
    }
    
    const runAnalysis = async () => {
      try {
        setIsAnalyzing(true)
        
        // Capture device info (only in browser)
        let device: DeviceData
        try {
          device = getDeviceInfo()
          
          // Fetch network/IP information
          const networkInfo = await fetchNetworkInfo()
          device = { ...device, ...networkInfo }
          
          setDeviceInfo(device)
        } catch (e) {
          console.error('Error getting device info:', e)
          device = {
            browser: 'unknown',
            language: 'en',
            platform: 'unknown',
            timezone: 'UTC',
          }
          setDeviceInfo(device)
        }
        
        // Get typing data from localStorage (captured during login)
        let intervals: number[] = []
        try {
          const storedTyping = localStorage.getItem('absher-typing-data')
          if (storedTyping) {
            intervals = JSON.parse(storedTyping)
          }
        } catch (e) {
          console.error('Failed to parse typing data', e)
        }
        
        // If no typing data, use suspicious pattern for demo
        if (intervals.length === 0) {
          intervals = [2500, 3200, 1800, 4500, 2100, 3800] // Slower typing = suspicious
        }
        
        const typing: TypingData = {
          intervals,
          backspaces: 3,
        }
        
        // Run analysis
        const result = analyzeUserBehavior(typing, device)
        setAiAnalysis(result)
        
        // Update threat level based on AI result
        const mappedLevel: ThreatLevel = 
          result.riskLevel === 'Low' ? 'LOW' :
          result.riskLevel === 'Medium' ? 'MEDIUM' : 'HIGH'
        
        setLevel(mappedLevel)
        setThreatLevel(mappedLevel)
      } catch (error) {
        console.error('Analysis error:', error)
        // Fallback: set default analysis
        setAiAnalysis({
          typingScore: -0.5,
          deviceScore: 0.2,
          networkScore: 0.3,
          finalScore: -0.15,
          riskLevel: 'High',
          reasoning: ['حدث خطأ في التحليل', 'يرجى المحاولة مرة أخرى'],
        })
      } finally {
        setIsAnalyzing(false)
      }
    }
    
    // Small delay to ensure component is mounted
    const timer = setTimeout(runAnalysis, 100)
    return () => clearTimeout(timer)
  }, [])

  const completedAll = useMemo(
    () => verificationSteps.every((step) => stepState[step.id]),
    [stepState],
  )

  const handleStep = (id: string) => {
    if (processingStep || stepState[id]) return
    
    // Special handling for Face ID
    if (id === 'bio') {
      handleFaceIdVerification()
      return
    }
    
    setProcessingStep(id)
    setTimeout(() => {
      setStepState((prev) => ({ ...prev, [id]: true }))
      setProcessingStep(null)
      if (id === 'device') {
        setLevel('MEDIUM')
        setThreatLevel('MEDIUM')
      }
    }, 900)
  }

  const handleFaceIdVerification = () => {
    setProcessingStep('bio')
    
    // Simulate Face ID verification
    setTimeout(() => {
      setFaceIdVerified(true)
      setStepState((prev) => ({ ...prev, bio: true }))
      setProcessingStep(null)
      // Face ID verification reduces threat level
      if (threatLevel === 'HIGH') {
        setLevel('MEDIUM')
        setThreatLevel('MEDIUM')
      }
    }, 2000) // Simulate 2 seconds for Face ID scan
  }

  const handleSuccess = () => {
    setThreatLevel('LOW')
    setCitizenMonitorFlag(true)
    router.push('/citizen-dashboard')
  }

  const handleFailure = () => {
    setThreatLevel('HIGH')
    router.push('/access-denied')
  }

  const activeLevel = levelCopy[threatLevel]

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white rounded-2xl shadow-lg border border-red-100 p-6">
          <div className="flex items-start gap-3 text-red-600">
            <HiOutlineExclamation className="text-3xl flex-shrink-0" />
            <div>
              <p className="font-bold text-lg">⚠️ تم رصد نشاط غير مألوف على حسابك</p>
              <p className="text-sm text-gray-600">
                تم إيقاف جميع العمليات مؤقتًا حتى يتم التأكد من هويتك. الرجاء إتمام الخطوات
                التالية.
              </p>
            </div>
          </div>
          <div className={`mt-4 rounded-xl p-4 flex items-center gap-3 ${activeLevel.bg}`}>
            <HiCheckCircle className={`${activeLevel.tone} text-2xl`} />
            <div>
              <p className={`font-semibold ${activeLevel.tone}`}>{activeLevel.title}</p>
              <p className="text-sm text-gray-600">
                يتم تحديث مؤشر التهديد لحظيًا بناءً على خطوات التحقق التي تكملها.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl shadow border border-gray-100 p-5 space-y-2">
            <h3 className="text-lg font-semibold text-gray-900">تحليل الجلسة الحالي</h3>
            <p className="text-sm text-gray-600">يتم جمع البيانات فعلياً وإرسالها لمحرك Absher Neuron:</p>
            {isAnalyzing ? (
              <div className="mt-3 text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-xs text-primary">🔄 جارٍ تحليل السلوك عبر AI...</p>
              </div>
            ) : aiAnalysis && deviceInfo ? (
              <div className="space-y-3 mt-2">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs font-semibold text-gray-600 mb-2">📊 البيانات المجمعة:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• الجهاز: <span className="font-semibold">{deviceInfo.browser}</span> على <span className="font-semibold">{deviceInfo.platform}</span></li>
                    <li>• الموقع: <span className="font-semibold">{deviceInfo.timezone}</span></li>
                    <li>• اللغة: <span className="font-semibold">{deviceInfo.language}</span></li>
                  </ul>
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs font-semibold text-blue-700 mb-2">🤖 نتائج تحليل AI:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• نقاط الكتابة: <span className={`font-bold ${aiAnalysis.typingScore > 0 ? 'text-green-600' : aiAnalysis.typingScore > -0.1 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.typingScore.toFixed(3)}</span> {aiAnalysis.typingScore > 0 ? '✅ طبيعي' : aiAnalysis.typingScore > -0.1 ? '⚠️ مشبوه' : '❌ خطير'}</li>
                    <li>• نقاط الجهاز: <span className={`font-bold ${aiAnalysis.deviceScore > 0.5 ? 'text-green-600' : aiAnalysis.deviceScore > 0.3 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.deviceScore.toFixed(3)}</span> {aiAnalysis.deviceScore > 0.5 ? '✅ موثوق' : aiAnalysis.deviceScore > 0.3 ? '⚠️ غير معروف' : '❌ مشبوه'}</li>
                    <li>• نقاط الشبكة/IP: <span className={`font-bold ${aiAnalysis.networkScore > 0.5 ? 'text-green-600' : aiAnalysis.networkScore > 0.3 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.networkScore.toFixed(3)}</span> {aiAnalysis.networkScore > 0.5 ? '✅ آمن' : aiAnalysis.networkScore > 0.3 ? '⚠️ مشبوه' : '❌ خطير'}</li>
                    <li>• النقاط النهائية: <span className={`font-bold text-lg ${aiAnalysis.finalScore >= 0.2 ? 'text-green-600' : aiAnalysis.finalScore >= -0.1 ? 'text-yellow-600' : 'text-red-600'}`}>{aiAnalysis.finalScore.toFixed(3)}</span></li>
                    <li>• مستوى المخاطر: <span className={`font-bold text-lg ${aiAnalysis.riskLevel === 'Low' ? 'text-green-600' : aiAnalysis.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'}`}>
                      {aiAnalysis.riskLevel === 'Low' ? '🟢 منخفض' : aiAnalysis.riskLevel === 'Medium' ? '🟡 متوسط' : '🔴 عالي'}
                    </span></li>
                  </ul>
                </div>
                {aiAnalysis.networkInfo && (
                  <div className="bg-purple-50 rounded-lg p-3 mt-2">
                    <p className="text-xs font-semibold text-purple-700 mb-2">🌐 معلومات الشبكة/IP:</p>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>• IP Address: <span className="font-semibold">{aiAnalysis.networkInfo.ip}</span></li>
                      <li>• البلد: <span className="font-semibold">{aiAnalysis.networkInfo.country}</span></li>
                      <li>• المدينة: <span className="font-semibold">{aiAnalysis.networkInfo.city}</span></li>
                      <li>• مزود الخدمة: <span className="font-semibold">{aiAnalysis.networkInfo.isp}</span></li>
                      {aiAnalysis.networkInfo.isVPN && <li>• ⚠️ VPN: <span className="font-bold text-red-600">مكتشف</span></li>}
                      {aiAnalysis.networkInfo.isProxy && <li>• ⚠️ Proxy: <span className="font-bold text-red-600">مكتشف</span></li>}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <ul className="text-sm text-gray-700 space-y-1 mt-2">
                <li>الجهاز الحالي: {sessionSignals.currentDevice}</li>
                <li>الموقع الحالي: {sessionSignals.currentLocation}</li>
                <li>آخر جهاز موثوق: {sessionSignals.lastKnownDevice}</li>
                <li>آخر موقع معروف: {sessionSignals.lastKnownLocation}</li>
                <li>زمن السفر غير المنطقي: {sessionSignals.travelTime}</li>
              </ul>
            )}
          </div>
          <div className="bg-white rounded-2xl shadow border border-red-100 p-5">
            <h3 className="text-lg font-semibold text-red-700 mb-2">لماذا تم تفعيل التحقق؟</h3>
            {isAnalyzing ? (
              <p className="text-sm text-gray-600">جارٍ تحليل البيانات...</p>
            ) : aiAnalysis ? (
              <>
                <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
                  {aiAnalysis.reasoning.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
                <p className="text-xs text-gray-500 mt-3">
                  هذه المؤشرات قادمة من محرك AI للتحليل السلوكي، وليست نصوصاً ثابتة. يتم تحديثها عند كل محاولة
                  دخول بناءً على نماذج مدربة.
                </p>
              </>
            ) : (
              <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside">
                {sessionSignals.riskReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {verificationSteps.map((step) => (
            <button
              key={step.id}
              onClick={() => handleStep(step.id)}
              disabled={!!processingStep || stepState[step.id]}
              className={`text-right rounded-2xl border p-4 shadow-sm transition relative ${
                stepState[step.id]
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-gray-200 bg-white hover:border-primary'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl">{step.icon}</span>
                <p className="font-semibold text-lg flex-1">{step.title}</p>
              </div>
              <p className="text-sm text-gray-600">{step.description}</p>
              {processingStep === step.id && step.id === 'bio' && (
                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  </div>
                  <p className="text-xs text-primary text-center">🔍 جارٍ مسح الوجه...</p>
                  <p className="text-xs text-gray-500 text-center">يرجى النظر إلى الكاميرا</p>
                </div>
              )}
              {processingStep === step.id && step.id !== 'bio' && (
                <p className="text-xs text-primary mt-2">جارٍ التحقق...</p>
              )}
              {stepState[step.id] && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-green-600 text-xl">✓</span>
                  <p className="text-xs text-green-700">تم التحقق من هذه الخطوة</p>
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow p-6 space-y-4 border border-gray-100">
          <p className="text-gray-700">
            أكمل الخطوات الثلاث قبل الاستمرار. يمكنك أيضًا إعادة تشغيل الفحص إذا لاحظت نشاطاً غير
            عادي.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSuccess}
              disabled={!completedAll}
              className="flex-1 min-w-[200px] bg-primary text-white rounded-xl py-3 font-semibold shadow disabled:opacity-50 disabled:cursor-not-allowed"
            >
              إنهاء التحقق والانتقال للخدمات
            </button>
            <button
              onClick={handleFailure}
              className="flex-1 min-w-[200px] border border-red-300 text-red-600 rounded-xl py-3 font-semibold hover:bg-red-50 transition"
            >
              فشل التحقق
            </button>
            <button
              onClick={() => {
                setStepState({})
                setThreatLevel('HIGH')
                setLevel('HIGH')
              }}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              <HiRefresh />
              إعادة خطوات التحقق
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SecurityCheckPage() {
  return (
    <ProtectedRoute requiredRole="citizen">
      <SecurityCheckContent />
    </ProtectedRoute>
  )
}

