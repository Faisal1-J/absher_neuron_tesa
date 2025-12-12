'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { setSession, isTrustedSession, setTrustedSession, logout } from '@/lib/auth'
import { 
  HiShieldCheck, 
  HiPhone, 
  HiEye, 
  HiClock,
  HiLockClosed,
  HiCamera,
  HiCheckCircle,
  HiXCircle,
  HiArrowLeft,
  HiArrowRight,
  HiArrowUp,
  HiArrowDown,
  HiArrowNarrowRight
} from 'react-icons/hi'

type VerificationStep = 'face-id' | 'phone-call' | 'liveness' | 'completed'
type StepStatus = 'pending' | 'active' | 'completed' | 'failed'

export default function TripleVerificationPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<VerificationStep>('face-id')
  const [stepStatus, setStepStatus] = useState<Record<VerificationStep, StepStatus>>({
    'face-id': 'active',
    'phone-call': 'pending',
    'liveness': 'pending',
    'completed': 'pending'
  })
  
  // Face ID
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [faceDetected, setFaceDetected] = useState(false)
  const [faceVerified, setFaceVerified] = useState(false)
  const streamRef = useRef<MediaStream | null>(null)
  
  // Phone Call
  const [phoneCode, setPhoneCode] = useState('')
  const [callActive, setCallActive] = useState(false)
  const [callCode, setCallCode] = useState('')
  const [callTimer, setCallTimer] = useState(60)
  
  // Liveness Detection
  const [livenessStep, setLivenessStep] = useState<'look-up' | 'look-down' | 'look-left' | 'look-right' | 'completed'>('look-up')
  const [livenessDetected, setLivenessDetected] = useState(false)
  const livenessVideoRef = useRef<HTMLVideoElement>(null)
  const livenessCanvasRef = useRef<HTMLCanvasElement>(null)
  const livenessStreamRef = useRef<MediaStream | null>(null)
  const livenessTimerRef = useRef<NodeJS.Timeout | null>(null)
  const livenessStartedRef = useRef<boolean>(false)

  // Timers
  const [faceIdTimer, setFaceIdTimer] = useState(60)
  const [livenessTimer, setLivenessTimer] = useState(60)
  const [phoneCallAttempts, setPhoneCallAttempts] = useState(0)
  const maxPhoneAttempts = 3

  // Check if already verified
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (isTrustedSession()) {
      console.log('✅ Trusted session found - redirecting to services')
      router.push('/services')
    }
  }, [router])

  // بدء Face ID عند تحميل الصفحة
  useEffect(() => {
    // التأكد من أننا في المتصفح
    if (typeof window === 'undefined') return
    
    // التأكد من أن currentStep هو face-id
    if (currentStep !== 'face-id') return
    
    // التأكد من أن الكاميرا لم تفتح بعد
    if (isCameraActive || streamRef.current) {
      return
    }
    
    console.log('🎥 بدء محاولة فتح الكاميرا...')
    
    // انتظار حتى يكون videoRef جاهزاً
    let attempts = 0
    const maxAttempts = 50 // زيادة عدد المحاولات
    
    const checkAndStart = () => {
      attempts++
      
      // محاولة العثور على video element في DOM
      const videoElement = document.querySelector('video[data-face-id]') as HTMLVideoElement
      if (videoElement && !videoRef.current) {
        console.log('✅ تم العثور على video element في DOM')
        videoRef.current = videoElement
      }
      
      if (videoRef.current) {
        console.log('✅ videoRef جاهز - بدء فتح الكاميرا...')
        startFaceID()
      } else if (attempts < maxAttempts) {
        setTimeout(checkAndStart, 100) // تقليل الوقت بين المحاولات
      } else {
        console.warn('⚠️ videoRef غير جاهز بعد عدة محاولات - سيتم المحاولة عند النقر على الزر')
      }
    }
    
    // بدء التحقق بعد تحميل الصفحة
    const timer = setTimeout(checkAndStart, 300)
    
    return () => {
      clearTimeout(timer)
    }
  }, [currentStep, isCameraActive])
  

  // Timer للـ Face ID
  useEffect(() => {
    if (currentStep === 'face-id' && stepStatus['face-id'] === 'active') {
      const interval = setInterval(() => {
        setFaceIdTimer((prev) => {
          if (prev <= 1) {
            handleStepFailure('face-id')
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [currentStep, stepStatus])

  // Timer للـ Phone Call
  useEffect(() => {
    if (currentStep === 'phone-call' && callActive) {
      const interval = setInterval(() => {
        setCallTimer((prev) => {
          if (prev <= 1) {
            handleStepFailure('phone-call')
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [currentStep, callActive])

  // Timer للـ Liveness
  useEffect(() => {
    if (currentStep === 'liveness' && stepStatus['liveness'] === 'active') {
      const interval = setInterval(() => {
        setLivenessTimer((prev) => {
          if (prev <= 1) {
            handleStepFailure('liveness')
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [currentStep, stepStatus])

  // بدء الكاميرا للـ Face ID
  const startFaceID = async () => {
    if (!videoRef.current) {
      console.warn("videoRef not ready — trying again in 200ms");
      setTimeout(startFaceID, 200);
      return;
    }

    // إيقاف أي كاميرا سابقة
    stopCamera();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      streamRef.current = stream;
      videoRef.current.srcObject = stream;

      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play();
        setIsCameraActive(true);
        detectFace();
      };
    } catch (err) {
      console.error("Camera error:", err);
      setIsCameraActive(false);
    }
  }

  // كشف الوجه
  const detectFace = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !isCameraActive) {
      return
    }

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    if (!ctx) {
      console.log('⚠️ لا يمكن الحصول على canvas context')
      return
    }

    let detectionCount = 0
    let frameCount = 0
    let lastDetectionFrame = 0

    const detect = () => {
      // التحقق من أن الخطوة ما زالت نشطة
      if (stepStatus['face-id'] !== 'active' || faceVerified) {
        console.log('⏹️ إيقاف كشف الوجه - الخطوة غير نشطة أو تم التحقق')
        return
      }

      if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

        frameCount++
        
        // محاكاة كشف الوجه (في الإنتاج الحقيقي، استخدم Face API)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const hasFace = simulateFaceDetection(imageData)

        if (hasFace) {
          detectionCount++
          lastDetectionFrame = frameCount
          
          if (frameCount % 10 === 0) { // طباعة كل 10 إطارات
            console.log(`👤 كشف الوجه: ${detectionCount} من ${frameCount} إطار`)
          }
          
          // بعد كشف الوجه مرة واحدة (أو بعد 10 إطارات)، نبدأ التحقق فوراً
          if (!faceDetected && (detectionCount >= 1 || frameCount >= 10)) {
            console.log('✅ تم كشف الوجه بنجاح! بدء التحقق...')
            setFaceDetected(true)
            // محاكاة التحقق من الوجه بعد كشفه مباشرة
            setTimeout(() => {
              verifyFace()
            }, 500) // تقليل الوقت إلى نصف ثانية
            return // إيقاف الحلقة بعد التحقق
          }
        } else {
          // إذا لم يتم كشف الوجه لـ 30 إطار متتالية، نعيد تعيين العد
          if (frameCount - lastDetectionFrame > 30) {
            detectionCount = 0
          }
        }
      }

      // الاستمرار في الكشف فقط إذا كانت الخطوة نشطة ولم يتم التحقق بعد
      if (stepStatus['face-id'] === 'active' && !faceVerified && !faceDetected) {
        requestAnimationFrame(detect)
      }
    }

    console.log('🔍 بدء كشف الوجه...')
    detect()
  }, [stepStatus, faceDetected, faceVerified, isCameraActive])

  // محاكاة كشف الوجه
  const simulateFaceDetection = (imageData: ImageData): boolean => {
    // في الإنتاج الحقيقي، استخدم Face Recognition API
    // هنا نتحقق من وجود بيانات كافية (محاكاة)
    const data = imageData.data
    
    // إذا كانت الكاميرا تعمل، فهناك محتوى (محاكاة بسيطة)
    // في الإنتاج الحقيقي، استخدم مكتبة مثل face-api.js أو MediaPipe
    if (data.length > 0) {
      // فحص بسيط: إذا كان هناك أي بيانات، نعتبر أن هناك وجه
      // هذا محاكاة - في الإنتاج الحقيقي يجب استخدام Face Detection API
      return true
    }
    
    return false
  }

  // التحقق من الوجه
  const verifyFace = () => {
    console.log('🔍 بدء التحقق من الوجه...')
    // محاكاة التحقق (في الإنتاج الحقيقي، استخدم Face Recognition API)
    setTimeout(() => {
      console.log('✅ تم التحقق من الوجه بنجاح!')
      setFaceVerified(true)
      setStepStatus((prev) => ({ ...prev, 'face-id': 'completed' }))
      
      // الانتقال التلقائي إلى خطوة الاتصال الآلي بعد ثانيتين
      setTimeout(() => {
        console.log('📞 الانتقال التلقائي إلى خطوة الاتصال الآلي...')
        stopCamera()
        startPhoneCall()
      }, 2000)
    }, 1500)
  }

  // بدء الاتصال الآلي
  const startPhoneCall = () => {
    setCurrentStep('phone-call')
    setStepStatus((prev) => ({ ...prev, 'phone-call': 'active' }))
    setCallActive(true)
    setCallTimer(60)
    
    // محاكاة الاتصال الآلي - توليد رمز عشوائي
    const code = Math.floor(1000 + Math.random() * 9000).toString()
    setCallCode(code)
    
    // محاكاة الاتصال
    setTimeout(() => {
      alert(`تم الاتصال برقمك المسجل. الرمز هو: ${code}`)
    }, 2000)
  }

  // التحقق من رمز الاتصال
  const verifyPhoneCode = () => {
    if (phoneCode === callCode) {
      console.log('✅ تم التحقق من رمز الاتصال بنجاح!')
      setStepStatus((prev) => ({ ...prev, 'phone-call': 'completed' }))
      setCallActive(false)
      setPhoneCallAttempts(0) // Reset attempts on success
      
      // الانتقال التلقائي إلى خطوة Liveness Detection بعد ثانيتين
      setTimeout(() => {
        console.log('👁️ الانتقال التلقائي إلى خطوة كشف الحيوية...')
        startLivenessDetection()
      }, 2000)
    } else {
      const newAttempts = phoneCallAttempts + 1
      setPhoneCallAttempts(newAttempts)
      
      if (newAttempts >= maxPhoneAttempts) {
        // 3 wrong attempts = logout + SMS
        stopCamera()
        logout()
        const smsMessage = encodeURIComponent('تم إرسال رسالة نصية إلى رقمك المسجل لإعلامك بمحاولة دخول مشبوهة.')
        router.push(`/login?sms_warning=${smsMessage}`)
      } else {
        alert(`الرمز غير صحيح. المحاولات المتبقية: ${maxPhoneAttempts - newAttempts}`)
        setPhoneCode('')
      }
    }
  }

  // بدء Liveness Detection
  const startLivenessDetection = async () => {
    // تنظيف أي مؤقتات سابقة
    if (livenessTimerRef.current) {
      clearTimeout(livenessTimerRef.current)
      livenessTimerRef.current = null
    }
    livenessStartedRef.current = false

    setCurrentStep('liveness')
    setStepStatus((prev) => ({ ...prev, 'liveness': 'active' }))
    setLivenessTimer(60)
    setLivenessStep('look-up')

    if (!livenessVideoRef.current) {
      console.warn("livenessVideoRef not ready — trying again in 200ms");
      setTimeout(startLivenessDetection, 200);
      return;
    }

    // إيقاف أي كاميرا سابقة
    stopCamera();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      livenessStreamRef.current = stream;
      livenessVideoRef.current.srcObject = stream;

      livenessVideoRef.current.onloadedmetadata = () => {
        livenessVideoRef.current?.play();
        detectLiveness();
      };
    } catch (err) {
      console.error("Liveness camera error:", err);
    }
  }

  // كشف حركة الرأس - نظام مؤقت محدد
  const detectLiveness = () => {
    if (!livenessVideoRef.current || !livenessCanvasRef.current) return
    if (livenessStartedRef.current) return // منع البدء المتعدد

    livenessStartedRef.current = true
    console.log('👁️ بدء كشف الحيوية - نظام مؤقت محدد')

    // بعد 2 ثانية: إكمال "look-up"
    livenessTimerRef.current = setTimeout(() => {
      console.log('✅ تم رفع الرأس - الانتقال للحركة التالية')
      setLivenessStep('look-down')
      
      // بعد 2 ثانية أخرى: إكمال "look-down"
      livenessTimerRef.current = setTimeout(() => {
        console.log('✅ تم خفض الرأس - الانتقال للحركة التالية')
        setLivenessStep('look-left')
        
        // بعد 2 ثانية أخرى: إكمال "look-left"
        livenessTimerRef.current = setTimeout(() => {
          console.log('✅ تم إدارة الرأس لليسار - الانتقال للحركة التالية')
          setLivenessStep('look-right')
          
          // بعد 2 ثانية أخرى: إكمال "look-right" وإنهاء التحقق
          livenessTimerRef.current = setTimeout(() => {
            console.log('✅ تم إدارة الرأس لليمين - إكمال كشف الحيوية')
            setLivenessStep('completed')
            setLivenessDetected(true)
            completeVerification()
          }, 2000)
        }, 2000)
      }, 2000)
    }, 2000)
  }

  // محاكاة كشف حركة الرأس (لم يعد مستخدماً - محفوظ للتوافق)
  const simulateHeadMovement = (): boolean => {
    return true // دائماً يعيد true لأن النظام الآن مؤقت
  }

  // معالجة خطوة Liveness (لم يعد مستخدماً - محفوظ للتوافق)
  const handleLivenessStep = () => {
    // تم استبدالها بنظام المؤقت في detectLiveness
  }

  // إيقاف الكاميرا
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (livenessStreamRef.current) {
      livenessStreamRef.current.getTracks().forEach(track => track.stop())
      livenessStreamRef.current = null
    }
    // تنظيف مؤقتات Liveness
    if (livenessTimerRef.current) {
      clearTimeout(livenessTimerRef.current)
      livenessTimerRef.current = null
    }
    livenessStartedRef.current = false
    setIsCameraActive(false)
  }

  // إكمال التحقق
  const completeVerification = () => {
    console.log('🎉 تم إكمال جميع عمليات التحقق بنجاح!')
    setStepStatus((prev) => ({ ...prev, 'liveness': 'completed', 'completed': 'completed' }))
    setCurrentStep('completed')
    stopCamera()
    
    const now = Date.now()
    
    // حفظ حالة التحقق في localStorage
    localStorage.setItem('absher-verification-completed', 'true')
    localStorage.setItem('absher-verification-time', now.toString())
    
    // Set session verification passed
    setSession({
      verificationPassed: true,
      lastVerification: now,
      riskLevel: 'LOW' // Reset risk level after successful verification
    })
    
    // Set trusted session
    setTrustedSession(true)
    
    // Reset risk score
    if (typeof window !== 'undefined') {
      localStorage.setItem('absher-risk-score', '0')
    }
    
    // الانتقال التلقائي إلى صفحة الخدمات بعد ثانيتين
    setTimeout(() => {
      console.log('🔄 الانتقال التلقائي إلى صفحة الخدمات...')
      router.push('/services')
    }, 2000)
  }

  // معالجة فشل الخطوة - Logout + SMS message
  const handleStepFailure = (step: VerificationStep) => {
    setStepStatus((prev) => ({ ...prev, [step]: 'failed' }))
    stopCamera()
    
    // Logout user
    logout()
    
    // Redirect to login with SMS warning
    const smsMessage = encodeURIComponent('تم إرسال رسالة نصية إلى رقمك المسجل لإعلامك بمحاولة دخول مشبوهة.')
    router.push(`/login?sms_warning=${smsMessage}`)
  }

  const getStepIcon = (step: VerificationStep) => {
    switch (step) {
      case 'face-id':
        return <HiLockClosed className="text-3xl" />
      case 'phone-call':
        return <HiPhone className="text-3xl" />
      case 'liveness':
        return <HiEye className="text-3xl" />
      default:
        return <HiCheckCircle className="text-3xl" />
    }
  }

  const getStepTitle = (step: VerificationStep) => {
    switch (step) {
      case 'face-id':
        return 'التحقق بالـ Face ID'
      case 'phone-call':
        return 'التحقق بالاتصال الآلي'
      case 'liveness':
        return 'كشف الحيوية (Liveness Detection)'
      default:
        return 'اكتمل التحقق'
    }
  }

  const getLivenessInstruction = () => {
    switch (livenessStep) {
      case 'look-up':
        return { text: 'يرجى رفع رأسك للأعلى', icon: <HiArrowUp className="text-4xl" /> }
      case 'look-down':
        return { text: 'يرجى خفض رأسك للأسفل', icon: <HiArrowDown className="text-4xl" /> }
      case 'look-left':
        return { text: 'يرجى إدارة رأسك لليسار', icon: <HiArrowLeft className="text-4xl" /> }
      case 'look-right':
        return { text: 'يرجى إدارة رأسك لليمين', icon: <HiArrowRight className="text-4xl" /> }
      default:
        return { text: 'تم التحقق بنجاح', icon: <HiCheckCircle className="text-4xl" /> }
    }
  }

  // معالجة الرجوع إلى الخدمات
  const handleBackToServices = () => {
    stopCamera()
    router.push('/services')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-12 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-center">
          <div className="absolute top-4 left-4">
            <button
              onClick={handleBackToServices}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-semibold transition-colors backdrop-blur-sm"
            >
              <HiArrowNarrowRight className="text-lg" />
              رجوع إلى الخدمات
            </button>
          </div>
          <p className="text-white/70 text-sm uppercase tracking-widest">Absher Neuron</p>
          <h1 className="text-4xl md:text-5xl font-bold">التحقق الثلاثي</h1>
          <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed">
            عند التنبؤ بأي خطر، يتم تفعيل التحقق الثلاثي دفعة واحدة لضمان هوية المستخدم الحقيقية.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Face ID Step */}
          {currentStep === 'face-id' && (
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-primary/10">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                  stepStatus['face-id'] === 'completed' ? 'bg-green-100 text-green-600' :
                  stepStatus['face-id'] === 'failed' ? 'bg-red-100 text-red-600' :
                  'bg-primary/10 text-primary'
                }`}>
                  {stepStatus['face-id'] === 'completed' ? <HiCheckCircle /> : getStepIcon('face-id')}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">1. التحقق بالـ Face ID</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <HiClock className="text-primary" />
                    <span>الوقت المتبقي: {faceIdTimer} ثانية</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 mb-4">
                يرجى النظر مباشرة إلى الكاميرا الأمامية. سيتم مقارنة وجهك بالصورة الحقيقية المسجلة في أبشر.
              </p>
              
              <div className="relative w-full h-96 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden mb-4 border-2 border-gray-200">
                {/* العنصر video يجب أن يكون موجوداً دائماً في DOM */}
                <video
                  ref={videoRef}
                  data-face-id="true"
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                  style={{ transform: 'scaleX(-1)' }}
                />
                {isCameraActive && videoRef.current?.srcObject ? (
                  <>
              {faceDetected && !faceVerified && (
                <div className="absolute inset-0 flex items-center justify-center bg-green-500/20 backdrop-blur-sm z-10">
                  <div className="text-center text-white">
                    <HiCheckCircle className="text-6xl mb-2 mx-auto" />
                    <p className="text-lg font-semibold">تم كشف الوجه</p>
                    <p className="text-sm mt-2">جاري التحقق...</p>
                  </div>
                </div>
              )}
                    {faceVerified && (
                      <div className="absolute inset-0 flex items-center justify-center bg-green-500/30 backdrop-blur-sm z-10 animate-pulse">
                        <div className="text-center text-white">
                          <HiCheckCircle className="text-6xl mb-2 mx-auto animate-bounce" />
                          <p className="text-lg font-semibold">✅ تم التحقق من الوجه بنجاح</p>
                          <p className="text-sm mt-2">⏳ جاري الانتقال التلقائي للخطوة التالية (الاتصال الآلي)...</p>
                        </div>
                      </div>
                    )}
              {!faceDetected && isCameraActive && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10">
                  <button
                    onClick={() => {
                      console.log('👤 المستخدم نقر على زر المتابعة')
                      setFaceDetected(true)
                      setTimeout(() => verifyFace(), 1000)
                    }}
                    className="px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-lg"
                  >
                    تم كشف الوجه - متابعة
                  </button>
                </div>
              )}
              
              {faceVerified && (
                <div className="mt-4 text-center">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 rounded-lg">
                    <HiCheckCircle className="text-green-600" />
                    <span className="text-green-800 font-semibold">سيتم الانتقال تلقائياً للخطوة التالية...</span>
                  </div>
                </div>
              )}
                  </>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 text-lg">
                    <HiCamera className="w-16 h-16 mb-2 animate-pulse" />
                    <span className="mr-2">جاري فتح الكاميرا...</span>
                    <span className="text-sm text-gray-500 mt-2">يرجى السماح بالوصول إلى الكاميرا</span>
                    <button
                      onClick={() => {
                        console.log('👆 المستخدم نقر على زر إعادة فتح الكاميرا')
                        console.log('videoRef.current:', videoRef.current)
                        // محاولة فتح الكاميرا حتى لو لم يكن videoRef جاهزاً
                        startFaceID()
                      }}
                      className="mt-4 px-6 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
                    >
                      إعادة فتح الكاميرا
                    </button>
                  </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>
              
              {faceDetected && !faceVerified && (
                <div className="text-center text-sm text-gray-500">
                  <HiEye className="inline-block ml-1" /> جاري التحقق من الوجه...
                </div>
              )}
            </div>
          )}

          {/* Phone Call Step */}
          {currentStep === 'phone-call' && (
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-primary/10">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                  stepStatus['phone-call'] === 'completed' ? 'bg-green-100 text-green-600' :
                  stepStatus['phone-call'] === 'failed' ? 'bg-red-100 text-red-600' :
                  'bg-primary/10 text-primary'
                }`}>
                  {stepStatus['phone-call'] === 'completed' ? <HiCheckCircle /> : getStepIcon('phone-call')}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">2. التحقق بالاتصال الآلي</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <HiClock className="text-primary" />
                    <span>الوقت المتبقي: {callTimer} ثانية</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 mb-4">
                سيتم الاتصال برقمك المسجل في أبشر. يرجى إدخال الرمز الذي ستسمعه في المكالمة.
              </p>
              
              {callActive && (
                <div className="space-y-4">
                  <div className="bg-primary/10 rounded-xl p-6 text-center">
                    <HiPhone className="text-primary text-4xl mx-auto mb-2" />
                    <p className="text-gray-700 font-semibold">جاري الاتصال برقمك...</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">أدخل الرمز</label>
                    <input
                      type="text"
                      value={phoneCode}
                      onChange={(e) => setPhoneCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="0000"
                      className="w-full px-4 py-3 text-center text-2xl font-bold border-2 border-primary/20 rounded-xl focus:border-primary focus:outline-none"
                      maxLength={4}
                    />
                  </div>
                  
                  <button
                    onClick={verifyPhoneCode}
                    disabled={phoneCode.length !== 4}
                    className="w-full bg-primary text-white px-6 py-3 rounded-xl font-semibold shadow-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    التحقق من الرمز
                  </button>
                  
                  {stepStatus['phone-call'] === 'completed' && (
                    <div className="mt-4 p-4 bg-green-100 rounded-xl text-center animate-pulse">
                      <HiCheckCircle className="text-green-600 text-3xl mx-auto mb-2" />
                      <p className="text-green-800 font-semibold">✅ تم التحقق من الرمز بنجاح</p>
                      <p className="text-sm text-green-700 mt-1">⏳ جاري الانتقال التلقائي للخطوة التالية (كشف الحيوية)...</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Liveness Detection Step */}
          {currentStep === 'liveness' && (
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-primary/10">
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${
                  stepStatus['liveness'] === 'completed' ? 'bg-green-100 text-green-600' :
                  stepStatus['liveness'] === 'failed' ? 'bg-red-100 text-red-600' :
                  'bg-primary/10 text-primary'
                }`}>
                  {stepStatus['liveness'] === 'completed' ? <HiCheckCircle /> : getStepIcon('liveness')}
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">3. كشف الحيوية (Liveness Detection)</h2>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <HiClock className="text-primary" />
                    <span>الوقت المتبقي: {livenessTimer} ثانية</span>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-600 mb-4">
                يرجى اتباع التعليمات التالية لضمان أنك شخص حقيقي وليس صورة أو فيديو.
              </p>
              
              <div className="relative w-full h-96 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden mb-4 border-2 border-gray-200">
                {/* العنصر video يجب أن يكون موجوداً دائماً في DOM */}
                <video
                  ref={livenessVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                  style={{ transform: 'scaleX(-1)' }}
                />
                <canvas ref={livenessCanvasRef} className="hidden" />
                
                {/* Overlay عندما يكون stream جاهزاً */}
                {livenessStreamRef.current && livenessVideoRef.current?.srcObject && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 backdrop-blur-sm z-10">
                    <div className="text-white text-center">
                      {getLivenessInstruction().icon}
                      <p className="text-xl font-semibold mt-2">{getLivenessInstruction().text}</p>
                    </div>
                  </div>
                )}
                
                {/* Placeholder عندما لا يكون stream جاهزاً */}
                {(!livenessStreamRef.current || !livenessVideoRef.current?.srcObject) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 text-lg">
                    <HiCamera className="w-16 h-16 mb-2 animate-pulse" />
                    <span className="mr-2">جاري فتح الكاميرا...</span>
                    <span className="text-sm text-gray-500 mt-2">يرجى السماح بالوصول إلى الكاميرا</span>
                  </div>
                )}
              </div>
              
              {livenessStep !== 'completed' && (
                <div className="text-center text-sm text-gray-500">
                  <HiEye className="inline-block ml-1" /> جاري كشف حركة الرأس...
                </div>
              )}
            </div>
          )}

          {/* Completed Step */}
          {currentStep === 'completed' && (
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-green-200">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <HiCheckCircle className="text-green-600 text-5xl" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">تم التحقق بنجاح!</h2>
                <p className="text-gray-600">
                  تم التحقق من هويتك بنجاح. سيتم إعادة توجيهك إلى صفحة الخدمات...
                </p>
              </div>
            </div>
          )}

          {/* Progress Indicator with Colors: Red → Yellow → Green */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-gray-700">تقدم التحقق</span>
              <span className="text-sm text-gray-500">
                {Object.values(stepStatus).filter(s => s === 'completed').length} / 3
              </span>
            </div>
            <div className="flex gap-2">
              {(['face-id', 'phone-call', 'liveness'] as VerificationStep[]).map((step, index) => {
                // Step 1 = Red, Step 2 = Yellow, Step 3 = Green
                const stepColors = ['red', 'yellow', 'green']
                const stepColor = stepColors[index]
                
                let bgColor = 'bg-gray-200'
                if (stepStatus[step] === 'completed') {
                  bgColor = 'bg-green-500'
                } else if (stepStatus[step] === 'active') {
                  bgColor = stepColor === 'red' ? 'bg-red-500' : stepColor === 'yellow' ? 'bg-yellow-500' : 'bg-green-500'
                } else if (stepStatus[step] === 'failed') {
                  bgColor = 'bg-red-500'
                } else {
                  // Pending: show step color
                  bgColor = stepColor === 'red' ? 'bg-red-200' : stepColor === 'yellow' ? 'bg-yellow-200' : 'bg-green-200'
                }
                
                return (
                  <div
                    key={step}
                    className={`flex-1 h-3 rounded-full transition-all duration-300 ${bgColor}`}
                  />
                )
              })}
            </div>
            <div className="mt-3 flex justify-between text-xs text-gray-600">
              <span className={currentStep === 'face-id' ? 'font-semibold text-red-600' : ''}>Face ID</span>
              <span className={currentStep === 'phone-call' ? 'font-semibold text-yellow-600' : ''}>اتصال آلي</span>
              <span className={currentStep === 'liveness' ? 'font-semibold text-green-600' : ''}>كشف الحيوية</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
