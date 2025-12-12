'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { HiShieldCheck, HiEye, HiEyeOff, HiLockClosed, HiUser, HiCheckCircle } from 'react-icons/hi'
import { 
  isAuthenticated, 
  setAuthenticated, 
  setUserRole, 
  setThreatLevel, 
  setCitizenMonitorFlag,
  getRiskScore,
  setRiskScore,
  increaseRiskScore,
  isNewDevice,
  isTrustedSession,
  DEMO_MODE
} from '@/lib/auth'

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [riskScoreState, setRiskScoreState] = useState<number | null>(null)
  const [riskDetected, setRiskDetected] = useState(false)
  const [idVerified, setIdVerified] = useState(false)
  const [smsWarning, setSmsWarning] = useState<string | null>(null)
  const typingIntervalsRef = useRef<number[]>([])
  const lastKeyTimeRef = useRef<number | null>(null)
  const clickCountRef = useRef<number>(0)
  const clickWindowStartRef = useRef<number>(Date.now())
  const idInputStartTimeRef = useRef<number | null>(null)

  // Check for SMS warning from URL params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const warning = params.get('sms_warning')
      if (warning) {
        setSmsWarning(decodeURIComponent(warning))
        // Clean URL
        window.history.replaceState({}, '', '/login')
      }
    }
  }, [])

  // Initialize risk score and check trusted session
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    // Reset risk score on login page
    setRiskScore(0)
    setRiskScoreState(0)
    
    // Check if new device - force verification
    if (isNewDevice() && !isTrustedSession()) {
      const riskIncrease = DEMO_MODE ? 80 : 70
      setRiskScore(riskIncrease)
      setRiskScoreState(riskIncrease)
    }
  }, [])

  // إذا كان المستخدم مسجل دخول بالفعل، توجهه لصفحة الخدمات
  useEffect(() => {
    if (isAuthenticated() && isTrustedSession()) {
      router.push('/services')
    }
  }, [router])

  // Capture typing behavior
  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined') return

    const handleKeyDown = (e: KeyboardEvent) => {
      const now = performance.now()
      if (lastKeyTimeRef.current !== null) {
        const interval = now - lastKeyTimeRef.current
        typingIntervalsRef.current.push(interval)
        
        // Track unusual keystroke timing
        if (interval < 50 || interval > 3000) {
          const riskIncrease = DEMO_MODE ? 10 : 3
          increaseRiskScore(riskIncrease)
        }
        
        // Keep only last 50 intervals
        if (typingIntervalsRef.current.length > 50) {
          typingIntervalsRef.current.shift()
        }
      }
      lastKeyTimeRef.current = now
    }

    const handleClick = () => {
      const now = Date.now()
      clickCountRef.current++
      
      // Reset window every 5 seconds
      if (now - clickWindowStartRef.current > 5000) {
        clickCountRef.current = 1
        clickWindowStartRef.current = now
      }
      
      // Fast clicking detection
      if (clickCountRef.current > 10) {
        const riskIncrease = DEMO_MODE ? 15 : 5
        increaseRiskScore(riskIncrease)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('click', handleClick)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('click', handleClick)
    }
  }, [])

  // Store typing data in localStorage for security-check to use
  useEffect(() => {
    // Only run in browser
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return

    if (typingIntervalsRef.current.length > 0) {
      try {
        localStorage.setItem('absher-typing-data', JSON.stringify(typingIntervalsRef.current))
      } catch (e) {
        console.error('Failed to save typing data:', e)
      }
    }
  }, [formData.username, formData.password])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // تحليل إضافي عند الضغط (نمط الكتابة، سرعة كلمة المرور، مقارنة الجهاز والموقع)
    const passwordSpeed =
      typingIntervalsRef.current.slice(-5).reduce((a, b) => a + b, 0) /
      Math.max(typingIntervalsRef.current.slice(-5).length, 1)
    
    // Analyze typing patterns
    const typingRisk = passwordSpeed > 2000 ? (DEMO_MODE ? 25 : 15) : 0 // Slow typing = suspicious
    
    // Device and location risk (simulated)
    const geoRisk = DEMO_MODE ? 20 : Math.random() * 20
    const deviceRisk = DEMO_MODE ? 15 : Math.random() * 15
    
    // Get current accumulated risk
    const currentRisk = getRiskScore()
    
    // Calculate total risk
    const totalRisk = Math.min(100, currentRisk + typingRisk + geoRisk + deviceRisk)
    
    // Save risk score
    setRiskScore(totalRisk)
    setRiskScoreState(totalRisk)

    // Check if new device - force verification
    const isNewDeviceFlag = isNewDevice()
    const threshold = DEMO_MODE ? 40 : 60

    setTimeout(() => {
      setIsLoading(false)
      setAuthenticated(true)
      setUserRole('citizen')
      setCitizenMonitorFlag(true)

      // Force verification for new device OR high risk
      if (isNewDeviceFlag || totalRisk >= threshold) {
        setThreatLevel('HIGH')
        setRiskDetected(true)
        router.push('/triple-verification')
      } else {
        setThreatLevel('LOW')
        router.push('/services')
      }
    }, 1200)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  // تحليل سريع بمجرد إدخال الهوية - Start behavioral monitoring
  const handleIdFocus = () => {
    idInputStartTimeRef.current = Date.now()
  }

  const handleIdBlur = () => {
    if (formData.username.trim().length >= 10) {
      // Calculate time spent entering ID
      if (idInputStartTimeRef.current) {
        const timeSpent = Date.now() - idInputStartTimeRef.current
        // Too fast or too slow = suspicious
        if (timeSpent < 2000 || timeSpent > 30000) {
          const riskIncrease = DEMO_MODE ? 15 : 5
          increaseRiskScore(riskIncrease)
        }
      }
      
      // Initial risk assessment
      const baseRisk = DEMO_MODE ? 30 : Math.floor(Math.random() * 30)
      const currentRisk = getRiskScore()
      const totalRisk = Math.min(100, baseRisk + currentRisk)
      setRiskScore(totalRisk)
      setRiskScoreState(totalRisk)
      setIdVerified(true)
    } else {
      setRiskScoreState(null)
      setIdVerified(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-white to-primary/5 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/login" className="flex justify-center items-center gap-3 mb-6">
            <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-3xl">N</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-primary">Absher Neuron</h1>
              <p className="text-sm text-gray-600">المنظومة العصبية الوطنية</p>
            </div>
          </Link>
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-gray-900">تسجيل الدخول</h2>
            <p className="text-gray-500 text-sm">Absher Neuron يبدأ التحليل فور إدخال الهوية.</p>
          </div>
        </div>

        {/* SMS Warning Banner */}
        {smsWarning && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <HiShieldCheck className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-red-900 mb-1">تنبيه أمني</p>
                <p className="text-sm text-red-700">{smsWarning}</p>
              </div>
            </div>
          </div>
        )}

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                اسم المستخدم أو الهوية الوطنية
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <HiUser className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleChange}
                  onFocus={handleIdFocus}
                  onBlur={handleIdBlur}
                  className="block w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                  placeholder="أدخل اسم المستخدم أو الهوية الوطنية"
                  dir="ltr"
                />
                {idVerified && (
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-primary">
                    <HiCheckCircle className="h-5 w-5" />
                  </div>
                )}
              </div>
              {riskScoreState !== null && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-1">
                    التنبؤ الأولي: {riskScoreState}/100 (يُحدّث بعد إدخال كلمة المرور)
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all ${
                        riskScoreState >= 60 ? 'bg-red-500' : 
                        riskScoreState >= 40 ? 'bg-yellow-500' : 
                        'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(100, riskScoreState)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <HiLockClosed className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full pr-10 pl-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                  placeholder="أدخل كلمة المرور"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <HiEyeOff className="h-5 w-5" />
                  ) : (
                    <HiEye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                />
                <label htmlFor="rememberMe" className="mr-2 block text-sm text-gray-700">
                  تذكرني
                </label>
              </div>
              <button
                type="button"
                className="text-sm text-primary hover:text-primary-dark font-medium"
                onClick={() => alert('للمساعدة والدعم، تواصل مع 9200-NEURON (محاكاة).')}
              >
                المساعدة / الدعم
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  جاري تسجيل الدخول...
                </>
              ) : (
                <>
                  <HiShieldCheck className="h-5 w-5" />
                  تسجيل الدخول
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="mt-6 pt-6 border-t border-gray-200 space-y-2 text-xs text-gray-500">
            <div className="flex items-start gap-3">
              <HiShieldCheck className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-gray-600">تنبيه مهم</p>
                <p>
                  هذه صفحة تسجيل دخول تجريبية للمواطنين. بعد تسجيل الدخول سيتم تنفيذ خطوات
                  التحقق الذكي قبل السماح بالوصول إلى الخدمات.
                </p>
              </div>
            </div>
            <p>
              إذا كنت محلل أمني{' '}
              <Link href="/analyst-login" className="text-primary font-semibold">
                انتقل إلى تسجيل دخول المحللين
              </Link>
            </p>
          </div>
        </div>

        {/* Additional Links */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            ليس لديك حساب؟{' '}
            <span className="text-primary font-semibold">خدمة التسجيل غير مفعّلة في هذا العرض</span>
          </p>
        </div>

        {/* Back to Home */}
        <div className="text-center">
          <Link
            href="/login"
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            ← العودة لتسجيل الدخول
          </Link>
        </div>
      </div>
    </div>
  )
}

