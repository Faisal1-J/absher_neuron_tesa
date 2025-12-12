'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  HiOutlineUserCircle, 
  HiOutlineDeviceMobile, 
  HiOutlineLocationMarker, 
  HiOutlineDocumentText, 
  HiOutlineCreditCard, 
  HiOutlineShieldCheck, 
  HiOutlinePhone,
  HiOutlineLogout,
  HiOutlineCog
} from 'react-icons/hi'
import { captureDeviceInfo, fetchNetworkInfo } from '@/lib/ai/deviceCapture'
import { analyzeUserBehavior, TypingData, DeviceData, BehaviorData } from '@/lib/ai/analyzeBehavior'
import { logout, getSession, setSession, isTrustedSession, increaseRiskScore, getRiskScore, DEMO_MODE } from '@/lib/auth'

const services: Array<{
  title: string
  description: string
  icon: JSX.Element
  href: string
  isSensitive?: boolean
}> = [
  { title: 'معلوماتي', description: 'مراجعة وتحديث بياناتك.', icon: <HiOutlineUserCircle className="text-primary text-2xl" />, href: '/services/profile' },
  { title: 'مركباتي', description: 'إدارة المركبات والتجديد.', icon: <HiOutlineDeviceMobile className="text-primary text-2xl" />, href: '/services/vehicles' },
  { title: 'الجوازات', description: 'إصدار وتجديد الجوازات.', icon: <HiOutlineDocumentText className="text-primary text-2xl" />, href: '/services/passports' },
  { title: 'المخالفات', description: 'عرض وسداد المخالفات.', icon: <HiOutlineCreditCard className="text-primary text-2xl" />, href: '/services/fines' },
  { title: 'المرور', description: 'خدمات المرور والاستعلام.', icon: <HiOutlineLocationMarker className="text-primary text-2xl" />, href: '/services/traffic' },
  { title: 'خدماتي', description: 'كل خدماتك في مكان واحد.', icon: <HiOutlineShieldCheck className="text-primary text-2xl" />, href: '/services/my-services' },
  { title: 'العمليات الحساسة', description: 'عمليات تتطلب تحقق إضافي.', icon: <HiOutlineShieldCheck className="text-primary text-2xl" />, href: '/services/sensitive-operations', isSensitive: true },
  { title: 'الإعدادات', description: 'إعدادات الحساب والتفضيلات.', icon: <HiOutlineCog className="text-primary text-2xl" />, href: '/services/settings' },
]

const sensitiveActions = [
  'نقل ملكية سيارة',
  'تحويل صك',
  'التوكيلات',
  'تجديد جواز لشخص آخر',
  'تعديل رقم الجوال',
  'إضافة مفوض',
]

export default function ServicesPage() {
  const router = useRouter()
  const [navigationHistory, setNavigationHistory] = useState<string[]>([])
  const [behaviorScore, setBehaviorScore] = useState<number | null>(null)
  const [isMonitoring, setIsMonitoring] = useState(true)
  const monitoringIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastAnalysisRef = useRef<number>(0)
  
  // تتبع الإجراءات المشبوهة
  const [suspiciousActions, setSuspiciousActions] = useState<Array<{action: string, timestamp: number}>>([])
  const [clickTimestamps, setClickTimestamps] = useState<number[]>([])
  const [serviceClicks, setServiceClicks] = useState<Set<string>>(new Set())
  const lastActionTimeRef = useRef<number>(Date.now())
  const navigationTimestampsRef = useRef<number[]>([])
  const clickHistoryRef = useRef<Array<{ timestamp: number; target: string }>>([])
  const lastNavigationTimeRef = useRef<number>(Date.now())

  // Behavioral tracking functions
  const calculateClicksPerSecond = (): number => {
    if (clickTimestamps.length < 2) return 0
    const recentClicks = clickTimestamps.slice(-10)
    if (recentClicks.length < 2) return 0
    const timeSpan = recentClicks[recentClicks.length - 1] - recentClicks[0]
    if (timeSpan === 0) return 0
    return (recentClicks.length - 1) / (timeSpan / 1000)
  }

  const calculateNavigationSpeed = (): number => {
    if (navigationTimestampsRef.current.length === 0) return 10000
    const avgSpeed = navigationTimestampsRef.current.reduce((a, b) => a + b, 0) / navigationTimestampsRef.current.length
    return avgSpeed
  }

  const calculateAbnormalRepetitiveClicks = (): number => {
    if (clickHistoryRef.current.length < 3) return 0
    const recentClicks = clickHistoryRef.current.slice(-10)
    let repetitiveScore = 0
    for (let i = 0; i < recentClicks.length - 2; i++) {
      const click1 = recentClicks[i]
      const click2 = recentClicks[i + 1]
      const click3 = recentClicks[i + 2]
      if (click1.target === click2.target && click2.target === click3.target) {
        const timeSpan = click3.timestamp - click1.timestamp
        if (timeSpan < 2000) repetitiveScore += 0.3
      }
    }
    return Math.min(1, repetitiveScore)
  }

  const calculateSuddenNavigationSpike = (): number => {
    if (navigationTimestampsRef.current.length < 3) return 0
    const recentNavs = navigationTimestampsRef.current.slice(-5)
    const avgSpeed = recentNavs.reduce((a, b) => a + b, 0) / recentNavs.length
    if (avgSpeed < 3000) return 1 - (avgSpeed / 3000)
    return 0
  }

  const getBehaviorMetrics = (): BehaviorData => {
    return {
      clicksPerSecond: calculateClicksPerSecond(),
      navigationSpeed: calculateNavigationSpeed(),
      abnormalRepetitiveClicks: calculateAbnormalRepetitiveClicks(),
      suddenNavigationSpike: calculateSuddenNavigationSpike()
    }
  }

  // Check session verification status
  const checkSessionVerification = (): boolean => {
    const session = getSession()
    return session.verificationPassed === true
  }

  // Risk analysis on mount - check before allowing access
  useEffect(() => {
    if (typeof window === 'undefined') return

    const performRiskAnalysis = async () => {
      try {
        // Check if verification already passed
        if (checkSessionVerification()) {
          console.log('✅ التحقق الثلاثي مكتمل - السماح بالوصول')
          return
        }

        // Collect data for analysis
        const deviceInfo = captureDeviceInfo()
        const networkInfo = await fetchNetworkInfo()
        const device: DeviceData = { ...deviceInfo, ...networkInfo }

        // Get typing data
        let typingIntervals: number[] = []
        try {
          const storedTyping = localStorage.getItem('absher-typing-data')
          if (storedTyping) {
            typingIntervals = JSON.parse(storedTyping)
          }
        } catch (e) {
          console.error('Failed to parse typing data', e)
        }

        if (typingIntervals.length === 0) {
          typingIntervals = [2500, 3200, 1800, 4500, 2100, 3800]
        }

        const typing: TypingData = {
          intervals: typingIntervals,
          backspaces: 3,
        }

        // Get behavior metrics
        const behavior = getBehaviorMetrics()

        // Call API for risk analysis
        const response = await fetch('/api/behavior', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ typing, device, behavior })
        })

        if (!response.ok) {
          console.error('Risk analysis failed')
          return
        }

        const analysis = await response.json()

        // Update session with risk level
        setSession({ riskLevel: analysis.riskLevel === 'High' ? 'HIGH' : analysis.riskLevel === 'Medium' ? 'MEDIUM' : 'LOW' })

        // If HIGH risk and verification not passed, redirect to triple verification
        if (analysis.riskLevel === 'High' && !checkSessionVerification()) {
          console.warn('🚨 خطر عالي مكتشف! إعادة توجيه للتحقق الثلاثي...')
          router.push('/triple-verification')
          return
        }

        // Allow access if LOW risk or verification passed
        console.log('✅ خطر منخفض - السماح بالوصول', { riskLevel: analysis.riskLevel })
      } catch (error) {
        console.error('خطأ في تحليل المخاطر:', error)
      }
    }

    performRiskAnalysis()
  }, [router])

  // نظام التنبؤ الذكي - يعمل في الخلفية
  useEffect(() => {
    if (typeof window === 'undefined') return

    const runBackgroundMonitoring = async () => {
      try {
        // التحقق من صحة التحقق الثلاثي - إذا كان صالحاً، تخطي جميع فحوصات المخاطر
        if (checkSessionVerification()) {
          console.log('✅ التحقق الثلاثي صالح - تخطي فحوصات المخاطر')
          setBehaviorScore(0) // تعيين درجة آمنة
          return // إيقاف المراقبة - لا حاجة لفحص المخاطر
        }

        // 1. جمع معلومات الجهاز والموقع
        const deviceInfo = captureDeviceInfo()
        const networkInfo = await fetchNetworkInfo()
        const device: DeviceData = { ...deviceInfo, ...networkInfo }

        // 2. جمع بيانات الكتابة من localStorage
        let typingIntervals: number[] = []
        try {
          const storedTyping = localStorage.getItem('absher-typing-data')
          if (storedTyping) {
            typingIntervals = JSON.parse(storedTyping)
          }
        } catch (e) {
          console.error('Failed to parse typing data', e)
        }

        // إذا لم توجد بيانات كتابة، استخدم نمط مشبوه
        if (typingIntervals.length === 0) {
          typingIntervals = [2500, 3200, 1800, 4500, 2100, 3800] // نمط بطيء = مشبوه
        }

        const typing: TypingData = {
          intervals: typingIntervals,
          backspaces: 3,
        }

        // 3. Get behavior metrics
        const behavior = getBehaviorMetrics()

        // 4. تحليل السلوك (includes behavior metrics)
        const analysis = analyzeUserBehavior(typing, device, behavior)

        // 5. تحليل التنقل بين الصفحات
        const navigationRisk = analyzeNavigationBehavior(navigationHistory)

        // 6. تحليل الإجراءات المشبوهة
        const suspiciousBehaviorRisk = analyzeSuspiciousBehavior(
          suspiciousActions,
          clickTimestamps,
          serviceClicks
        )

        // 7. حساب النتيجة النهائية (using finalScore from analysis which includes behavior)
        const finalRiskScore = analysis.finalScore
        setBehaviorScore(finalRiskScore)

        // 8. Update session risk level
        setSession({ riskLevel: analysis.riskLevel === 'High' ? 'HIGH' : analysis.riskLevel === 'Medium' ? 'MEDIUM' : 'LOW' })

        // 9. Check accumulated risk score
        const currentRiskScore = getRiskScore()
        
        // 10. إذا كان هناك خطر عالي، افتح صفحة التحقق الثلاثي
        if ((analysis.riskLevel === 'High' || currentRiskScore >= 60) && !checkSessionVerification()) {
          console.warn('🚨 خطر عالي مكتشف! إعادة توجيه للتحقق الثلاثي...', {
            riskLevel: analysis.riskLevel,
            finalRiskScore,
            currentRiskScore
          })
          setIsMonitoring(false) // إيقاف المراقبة لتجنب التكرار
          router.push('/triple-verification')
          return
        }

        // 8. حفظ النتيجة في localStorage
        localStorage.setItem('absher-last-risk-score', finalRiskScore.toString())
        localStorage.setItem('absher-last-analysis', JSON.stringify(analysis))

      } catch (error) {
        console.error('خطأ في المراقبة الخلفية:', error)
      }
    }

    // تشغيل المراقبة كل 3 ثواني (أسرع للكشف الفوري)
    if (isMonitoring) {
      runBackgroundMonitoring() // تشغيل فوري
      monitoringIntervalRef.current = setInterval(runBackgroundMonitoring, 3000)
    }

    return () => {
      if (monitoringIntervalRef.current) {
        clearInterval(monitoringIntervalRef.current)
      }
    }
  }, [navigationHistory, router, isMonitoring, suspiciousActions, clickTimestamps, serviceClicks, checkSessionVerification])

  // تتبع التنقل بين الصفحات
  useEffect(() => {
    if (typeof window === 'undefined') return

    const currentPath = window.location.pathname
    const now = Date.now()
    const timeSinceLastNav = now - lastNavigationTimeRef.current
    
    // Track navigation
    navigationTimestampsRef.current.push(timeSinceLastNav)
    if (navigationTimestampsRef.current.length > 20) {
      navigationTimestampsRef.current.shift()
    }
    lastNavigationTimeRef.current = now

    setNavigationHistory((prev) => {
      const updated = [...prev, currentPath]
      // احتفظ بآخر 10 صفحات فقط
      return updated.slice(-10)
    })
  }, [])

  // تحليل سلوك التنقل
  const analyzeNavigationBehavior = (history: string[]): number => {
    if (history.length < 2) return 0

    // إذا انتقل مباشرة لصفحة حساسة = خطر
    const sensitivePaths = ['/transactions', '/transfer', '/delegation']
    const lastPath = history[history.length - 1]
    const secondLastPath = history[history.length - 2]

    // إذا انتقل مباشرة من الرئيسية لصفحة حساسة = مشبوه
    if (secondLastPath === '/' && sensitivePaths.includes(lastPath)) {
      return -0.5 // خطر عالي
    }

    // إذا كان التنقل سريع جداً (أقل من ثانيتين بين الصفحات) = مشبوه
    if (history.length > 3) {
      return -0.2 // خطر متوسط
    }

    return 0 // طبيعي
  }

  // تحليل الإجراءات المشبوهة
  const analyzeSuspiciousBehavior = (
    actions: Array<{action: string, timestamp: number}>,
    clicks: number[],
    services: Set<string>
  ): number => {
    let riskScore = 0
    const now = Date.now()

    // 1. إذا تم النقر على عدة خدمات حساسة بسرعة (أقل من 5 ثواني بين كل نقرتين)
    if (clicks.length >= 2) {
      const timeBetweenClicks = clicks.slice(-2).reduce((acc, curr, idx, arr) => {
        if (idx === 0) return 0
        return arr[idx] - arr[idx - 1]
      }, 0)
      
      if (timeBetweenClicks < 5000) { // أقل من 5 ثواني
        riskScore -= 0.4 // خطر عالي
      }
    }

    // 2. إذا تم فتح أكثر من 3 خدمات حساسة في أقل من 30 ثانية
    if (actions.length >= 3) {
      const timeSpan = actions[actions.length - 1].timestamp - actions[0].timestamp
      if (timeSpan < 30000) { // أقل من 30 ثانية
        riskScore -= 0.5 // خطر عالي جداً
      }
    }

    // 3. إذا تم النقر على نفس الخدمة عدة مرات بسرعة (محاولة اختراق)
    if (services.size === 1 && clicks.length >= 3) {
      const recentClicks = clicks.slice(-3)
      const timeSpan = recentClicks[recentClicks.length - 1] - recentClicks[0]
      if (timeSpan < 10000) { // أقل من 10 ثواني
        riskScore -= 0.6 // خطر عالي جداً
      }
    }

    // 4. إذا كان هناك نمط غير طبيعي (نقرات سريعة جداً)
    if (clicks.length >= 4) {
      const avgTimeBetweenClicks = clicks.slice(-4).reduce((acc, curr, idx, arr) => {
        if (idx === 0) return 0
        return acc + (arr[idx] - arr[idx - 1])
      }, 0) / (clicks.length - 1)
      
      if (avgTimeBetweenClicks < 2000) { // متوسط أقل من ثانيتين
        riskScore -= 0.5 // خطر عالي
      }
    }

    return Math.max(-1, Math.min(0, riskScore)) // بين -1 و 0
  }

  // معالجة النقر على خدمة حساسة
  const handleSensitiveAction = (action: string) => {
    // التحقق من صحة التحقق الثلاثي - إذا كان صالحاً، تخطي فحوصات المخاطر
    if (checkSessionVerification()) {
      console.log('✅ التحقق الثلاثي صالح - السماح بالعملية الحساسة')
      alert(`سيتم إجراء اتصال آلي للتحقق من هويتك قبل متابعة: ${action}`)
      return
    }

    const now = Date.now()
    
    // تتبع الإجراء
    setSuspiciousActions((prev) => [...prev, { action, timestamp: now }].slice(-10))
    setClickTimestamps((prev) => [...prev, now].slice(-20))
    
    // قبل فتح المعاملة الحساسة، تحقق من المخاطرة
    if (behaviorScore !== null && behaviorScore < -0.2) {
      // إذا كان هناك خطر، افتح التحقق الثلاثي أولاً
      setIsMonitoring(false)
      router.push('/triple-verification')
      return
    }

    // تحقق فوري من السلوك المشبوه
    const recentClicks = clickTimestamps.slice(-3)
    if (recentClicks.length >= 2) {
      const timeBetweenClicks = now - recentClicks[recentClicks.length - 1]
      if (timeBetweenClicks < 3000) { // أقل من 3 ثواني بين النقرات
        console.warn('🚨 سلوك مشبوه: نقرات سريعة جداً!')
        setIsMonitoring(false)
        router.push('/triple-verification')
        return
      }
    }

    // وإلا افتح نافذة التحقق بالاتصال الآلي
    alert(`سيتم إجراء اتصال آلي للتحقق من هويتك قبل متابعة: ${action}`)
  }

  // معالجة النقر على خدمة عادية
  const handleServiceClick = (serviceTitle: string, href: string, isSensitive: boolean = false) => {
    const now = Date.now()
    setClickTimestamps((prev) => [...prev, now].slice(-20))
    setServiceClicks((prev) => new Set([...Array.from(prev), serviceTitle]))
    clickHistoryRef.current.push({ timestamp: now, target: serviceTitle })
    if (clickHistoryRef.current.length > 100) {
      clickHistoryRef.current.shift()
    }
    lastActionTimeRef.current = now
    
    // Track navigation
    const timeSinceLastNav = now - lastNavigationTimeRef.current
    navigationTimestampsRef.current.push(timeSinceLastNav)
    if (navigationTimestampsRef.current.length > 20) {
      navigationTimestampsRef.current.shift()
    }
    lastNavigationTimeRef.current = now
    
    // If sensitive operation accessed directly, increase risk
    if (isSensitive && !isTrustedSession()) {
      const riskIncrease = DEMO_MODE ? 30 : 15
      increaseRiskScore(riskIncrease)
      
      // Fast navigation to sensitive operation = higher risk
      if (timeSinceLastNav < 2000) {
        increaseRiskScore(DEMO_MODE ? 20 : 10)
      }
      
      // Check if risk is now high
      if (getRiskScore() >= 60) {
        router.push('/triple-verification')
        return
      }
    }
    
    // Fast navigation detection
    if (timeSinceLastNav < 2000 && timeSinceLastNav > 0) {
      const riskIncrease = DEMO_MODE ? 20 : 8
      increaseRiskScore(riskIncrease)
    }
    
    // Multiple rapid clicks
    if (clickTimestamps.length > 0) {
      const recentClicks = clickTimestamps.slice(-5)
      if (recentClicks.length >= 3) {
        const timeSpan = recentClicks[recentClicks.length - 1] - recentClicks[0]
        if (timeSpan < 5000) {
          const riskIncrease = DEMO_MODE ? 15 : 5
          increaseRiskScore(riskIncrease)
        }
      }
    }
    
    router.push(href)
  }

  // معالجة تسجيل الخروج
  const handleLogout = () => {
    logout()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-16 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-center">
          <div className="absolute top-4 left-4">
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-semibold transition-colors backdrop-blur-sm"
            >
              <HiOutlineLogout className="text-lg" />
              تسجيل الخروج
            </button>
          </div>
          <p className="text-white/70 text-sm uppercase tracking-widest">Absher Neuron</p>
          <h1 className="text-4xl md:text-5xl font-bold">خدمات أبشر</h1>
          <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed">
            الذكاء التنبؤي يعمل في الخلفية لتحليل السلوك، الجهاز، والموقع أثناء التنقل بين الخدمات وضمان أن المستخدم هو المالك الحقيقي.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((item) => (
              <div 
                key={item.title} 
                onClick={() => handleServiceClick(item.title, item.href, item.isSensitive)}
                className={`bg-white rounded-2xl shadow-md border p-5 space-y-3 hover:shadow-lg transition-shadow cursor-pointer ${
                  item.isSensitive ? 'border-red-200 bg-red-50/50' : 'border-gray-100'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  item.isSensitive ? 'bg-red-100' : 'bg-primary/10'
                }`}>
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
                {item.isSensitive && (
                  <div className="flex items-center gap-2 text-red-600 text-xs font-semibold">
                    <HiOutlineShieldCheck className="text-sm" />
                    <span>يتطلب تحقق إضافي</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl border border-red-200 p-6 md:p-8 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <HiOutlineShieldCheck className="text-red-600 text-2xl" />
              <h3 className="text-xl font-bold text-gray-900">العمليات الحساسة</h3>
            </div>
            <p className="text-gray-700 text-sm leading-relaxed">
              العمليات الحساسة تتطلب تحقق إضافي عبر الاتصال الآلي برقمك المسجل. 
              سيتم إرسال رمز مكون من 4 أرقام عبر المكالمة لإكمال العملية.
            </p>
            <button
              onClick={() => router.push('/services/sensitive-operations')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors shadow-lg"
            >
              <HiOutlineShieldCheck className="text-lg" />
              عرض العمليات الحساسة
            </button>
          </div>

          {/* مؤشر المراقبة الخلفية (غير مرئي للمستخدم) */}
          {isMonitoring && (
            <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-2 opacity-0 pointer-events-none">
              <div className="text-xs text-gray-500">
                {behaviorScore !== null ? `Risk: ${behaviorScore.toFixed(2)}` : 'Monitoring...'}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
