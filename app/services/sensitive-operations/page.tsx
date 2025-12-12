'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  HiOutlineArrowRight, 
  HiOutlinePhone, 
  HiOutlineShieldCheck,
  HiOutlineDeviceMobile,
  HiOutlineUser,
  HiOutlineDocumentText,
  HiOutlineCreditCard,
  HiXCircle,
  HiCheckCircle
} from 'react-icons/hi'
import { increaseRiskScore, getRiskScore, logout, DEMO_MODE } from '@/lib/auth'

export default function SensitiveOperationsPage() {
  const router = useRouter()
  const [showCallModal, setShowCallModal] = useState(false)
  const [currentAction, setCurrentAction] = useState<string | null>(null)
  const [callCode, setCallCode] = useState('')
  const [enteredCode, setEnteredCode] = useState('')
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [isVerifying, setIsVerifying] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)

  const sensitiveActions = [
    {
      id: 'change-mobile',
      title: 'تغيير رقم الجوال',
      description: 'تعديل رقم الجوال المسجل في الحساب',
      icon: <HiOutlineDeviceMobile className="text-primary text-2xl" />
    },
    {
      id: 'change-name',
      title: 'تعديل الاسم',
      description: 'تعديل الاسم المسجل في الحساب',
      icon: <HiOutlineUser className="text-primary text-2xl" />
    },
    {
      id: 'transfer-vehicle',
      title: 'نقل ملكية مركبة',
      description: 'نقل ملكية مركبة إلى شخص آخر',
      icon: <HiOutlineDocumentText className="text-primary text-2xl" />
    },
    {
      id: 'modify-account',
      title: 'تعديل بيانات الحساب',
      description: 'تعديل البيانات الأساسية للحساب',
      icon: <HiOutlineCreditCard className="text-primary text-2xl" />
    },
    {
      id: 'add-delegate',
      title: 'إضافة مفوض',
      description: 'إضافة مفوض جديد للحساب',
      icon: <HiOutlineShieldCheck className="text-primary text-2xl" />
    }
  ]

  const handleSensitiveAction = (action: typeof sensitiveActions[0]) => {
    setCurrentAction(action.id)
    setShowCallModal(true)
    setCallCode('')
    setEnteredCode('')
    setWrongAttempts(0)
    setIsVerifying(false)
    setIsSuccess(false)
    
    // Generate random 4-digit code
    const code = Math.floor(1000 + Math.random() * 9000).toString()
    setCallCode(code)
    
    // Simulate call after 2 seconds
    setTimeout(() => {
      setIsVerifying(true)
      alert(`تم الاتصال برقمك المسجل. الرمز هو: ${code}`)
    }, 2000)
  }

  const handleVerifyCode = () => {
    if (enteredCode === callCode) {
      // Correct code
      setIsSuccess(true)
      setTimeout(() => {
        setShowCallModal(false)
        alert(`تم التحقق بنجاح. جاري متابعة العملية: ${sensitiveActions.find(a => a.id === currentAction)?.title}`)
        setCurrentAction(null)
        setIsSuccess(false)
      }, 2000)
    } else {
      // Wrong code
      const newAttempts = wrongAttempts + 1
      setWrongAttempts(newAttempts)
      
      if (newAttempts === 1) {
        // First wrong attempt - increase risk but don't kick out
        const riskIncrease = DEMO_MODE ? 20 : 10
        increaseRiskScore(riskIncrease)
        alert(`الرمز غير صحيح. تم زيادة درجة المخاطرة. المحاولات المتبقية: ${3 - newAttempts}`)
        setEnteredCode('')
        
        // Check if risk is now high
        if (getRiskScore() >= 60) {
          setTimeout(() => {
            setShowCallModal(false)
            router.push('/triple-verification')
          }, 1000)
        }
      } else if (newAttempts >= 3) {
        // 3 wrong attempts - logout + SMS
        logout()
        const smsMessage = encodeURIComponent('تم إرسال رسالة نصية لإعلامك بمحاولة تنفيذ عملية حساسة بطريقة غير صحيحة.')
        router.push(`/login?sms_warning=${smsMessage}`)
      } else {
        alert(`الرمز غير صحيح. المحاولات المتبقية: ${3 - newAttempts}`)
        setEnteredCode('')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-16 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <button
            onClick={() => router.push('/services')}
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg font-semibold transition-colors backdrop-blur-sm mb-4"
          >
            <HiOutlineArrowRight className="text-lg" />
            رجوع
          </button>
          <div className="text-center">
            <p className="text-white/70 text-sm uppercase tracking-widest">Absher Neuron</p>
            <h1 className="text-4xl md:text-5xl font-bold">العمليات الحساسة</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              العمليات التي تتطلب تحقق إضافي عبر الاتصال الآلي
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl border border-red-200 p-6 mb-8">
            <div className="flex items-start gap-4">
              <HiOutlineShieldCheck className="text-red-600 text-3xl mt-1" />
              <div>
                <h3 className="text-lg font-bold text-red-900 mb-2">تنبيه أمني</h3>
                <p className="text-red-800 text-sm">
                  جميع العمليات الحساسة تتطلب التحقق عبر الاتصال الآلي برقمك المسجل. 
                  سيتم إرسال رمز مكون من 4 أرقام عبر المكالمة.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sensitiveActions.map((action) => (
              <div
                key={action.id}
                onClick={() => handleSensitiveAction(action)}
                className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 space-y-4 hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="w-14 h-14 rounded-xl bg-red-50 flex items-center justify-center">
                  {action.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900">{action.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{action.description}</p>
                <div className="flex items-center gap-2 text-primary text-sm font-semibold">
                  <HiOutlinePhone className="text-lg" />
                  <span>يتطلب التحقق بالاتصال الآلي</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call Verification Modal */}
      {showCallModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <HiOutlinePhone className="text-primary text-4xl" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">التحقق بالاتصال الآلي</h3>
                <p className="text-gray-600">
                  {isVerifying ? (
                    <>جاري الاتصال برقمك المسجل...</>
                  ) : isSuccess ? (
                    <>✅ تم التحقق بنجاح!</>
                  ) : (
                    <>سيتم إجراء اتصال آلي للتحقق من هويتك قبل متابعة العملية</>
                  )}
                </p>
              </div>

              {isVerifying && !isSuccess && (
                <div className="space-y-4">
                  <div className="bg-primary/10 rounded-xl p-4">
                    <p className="text-sm text-gray-700 mb-2">أدخل الرمز المكون من 4 أرقام</p>
                    <input
                      type="text"
                      value={enteredCode}
                      onChange={(e) => setEnteredCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="0000"
                      className="w-full px-4 py-3 text-center text-2xl font-bold border-2 border-primary/20 rounded-xl focus:border-primary focus:outline-none"
                      maxLength={4}
                      dir="ltr"
                    />
                    {wrongAttempts > 0 && (
                      <p className="text-sm text-red-600 mt-2">
                        المحاولات الخاطئة: {wrongAttempts} / 3
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setShowCallModal(false)
                        setCurrentAction(null)
                        setEnteredCode('')
                        setWrongAttempts(0)
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      إلغاء
                    </button>
                    <button
                      onClick={handleVerifyCode}
                      disabled={enteredCode.length !== 4}
                      className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      التحقق
                    </button>
                  </div>
                </div>
              )}

              {isSuccess && (
                <div className="p-4 bg-green-100 rounded-xl">
                  <HiCheckCircle className="text-green-600 text-4xl mx-auto mb-2" />
                  <p className="text-green-800 font-semibold">تم التحقق بنجاح</p>
                </div>
              )}

              {!isVerifying && !isSuccess && (
                <button
                  onClick={() => setShowCallModal(false)}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  إلغاء
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

