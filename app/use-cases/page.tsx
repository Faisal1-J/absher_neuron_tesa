'use client'

import Link from 'next/link'
import { 
  HiShieldCheck, 
  HiUserGroup, 
  HiLightningBolt,
  HiUser,
  HiLockClosed,
  HiPhone,
  HiCamera,
  HiCheckCircle,
  HiXCircle,
  HiClock
} from 'react-icons/hi'

// مكون التحقق الثلاثي
const TripleVerification = () => (
  <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20 p-6 my-6">
    <h4 className="text-lg font-semibold text-gray-900 mb-4 text-center">التحقق الثلاثي</h4>
    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
      <div className="flex flex-col items-center gap-2">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl">
          <HiLockClosed />
        </div>
        <span className="text-sm font-semibold text-gray-700">Face ID</span>
      </div>
      <div className="text-primary text-2xl">+</div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl">
          <HiPhone />
        </div>
        <span className="text-sm font-semibold text-gray-700">اتصال آلي</span>
      </div>
      <div className="text-primary text-2xl">+</div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary text-2xl">
          <HiCamera />
        </div>
        <span className="text-sm font-semibold text-gray-700">كاميرا الوجه</span>
      </div>
    </div>
    <p className="text-sm text-gray-600 text-center mt-4">
      يتم تنفيذ جميع خطوات التحقق دفعة واحدة عند التنبؤ بالخطر
    </p>
  </div>
)

const realUserScenario = {
  title: 'المستخدم الحقيقي',
  description: 'سيناريو المستخدم الشرعي الذي يستخدم حسابه بشكل طبيعي وآمن.',
  steps: [
    {
      step: 'تسجيل الدخول',
      details: 'المستخدم يسجل الدخول برقم الهوية وكلمة المرور',
      duration: 'فوري',
      icon: <HiUser className="text-primary" />
    },
    {
      step: 'التنبؤ الذكي',
      details: 'النظام يعمل فور إدخال الرقم وكلمة المرور لتحليل السلوك',
      duration: 'فوري',
      icon: <HiLightningBolt className="text-primary" />
    },
    {
      step: 'التحقق الأول',
      details: 'اجتياز التحقق الأول (اتصال آلي) للوصول للصفحة الرئيسية',
      duration: '1 دقيقة',
      icon: <HiPhone className="text-primary" />
    },
    {
      step: 'في حالة وجود خطر',
      details: 'التحقق الثلاثي يظهر مباشرة قبل أي وصول للمعاملات',
      duration: '1 دقيقة',
      icon: <HiShieldCheck className="text-primary" />
    },
    {
      step: 'المعاملات الحساسة',
      details: 'إضافة اتصال آلي إضافي للمعاملات الحساسة (نقل ملكية مركبة، التحويلات، الصكوك، التوكيلات)',
      duration: '1 دقيقة',
      icon: <HiLockClosed className="text-primary" />
    }
  ]
}

const hackerScenario = {
  title: 'الهكر',
  description: 'سيناريو محاولة الاختراق وكيف يتعامل النظام معها.',
  steps: [
    {
      step: 'تسجيل الدخول',
      details: 'الهكر يسجل الدخول برقم الهوية وكلمة المرور المسروقة',
      duration: 'فوري',
      icon: <HiUser className="text-red-500" />
    },
    {
      step: 'كشف التنبؤ الذكي',
      details: 'التنبؤ الذكي يكشف السلوك أو الجهاز الغريب فور إدخال البيانات',
      duration: 'فوري',
      icon: <HiXCircle className="text-red-500" />
    },
    {
      step: 'التحقق الثلاثي',
      details: 'يظهر نفس صفحة التحقق الثلاثي فوراً (Face ID + اتصال آلي + كاميرا الوجه)',
      duration: '1 دقيقة',
      icon: <HiShieldCheck className="text-red-500" />
    },
    {
      step: 'فشل التحقق',
      details: 'إذا فشل: إخراج فوري + SMS للمستخدم الأصلي يطلب تغيير كلمة المرور',
      duration: 'فوري',
      icon: <HiXCircle className="text-red-500" />
    },
    {
      step: 'عدم الوصول',
      details: 'لا يمكن الوصول للصفحة الرئيسية أو المعاملات إلا بعد التحقق الكامل من المستخدم الحقيقي',
      duration: '-',
      icon: <HiLockClosed className="text-red-500" />
    }
  ]
}

export default function UseCasesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* القسم العلوي مع وصف الفكرة */}
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-white/70">Use Cases</p>
          <h1 className="text-4xl md:text-5xl font-bold">سيناريوهات الاستخدام</h1>
          
          {/* وصف الفكرة النهائي */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 max-w-4xl">
            <h2 className="text-2xl font-bold mb-4">Absher Neuron - نظام ذكاء اصطناعي متكامل</h2>
            <p className="text-lg text-white/90 leading-relaxed mb-3">
              Absher Neuron هو نظام ذكاء اصطناعي متكامل داخل منصة أبشر للتنبؤ بالمخاطر الأمنية والسلوكية قبل وقوعها.
            </p>
            <p className="text-lg text-white/90 leading-relaxed mb-3">
              يراقب سلوك المستخدم ويتحقق من الهوية الحقيقية عند وجود أي خطر.
            </p>
            <p className="text-lg text-white/90 leading-relaxed">
              <strong>التحقق الثلاثي</strong> يتم دفعة واحدة عند التنبؤ بالخطر: <strong>Face ID + اتصال آلي + كاميرا الوجه</strong>.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          {/* سيناريو المستخدم الحقيقي */}
          <article className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3 text-primary text-sm font-semibold uppercase tracking-widest">
                <HiUser />
                سيناريو المستخدم الحقيقي
              </div>
              <h2 className="text-3xl font-bold text-gray-900">{realUserScenario.title}</h2>
              <p className="text-gray-600 leading-relaxed text-lg">{realUserScenario.description}</p>
              
              <div className="space-y-4">
                {realUserScenario.steps.map((item, index) => (
                  <div key={index} className="bg-gray-50 rounded-xl border border-gray-100 p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-2xl">
                        {item.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{item.step}</h3>
                          {item.duration && (
                            <span className="flex items-center gap-1 text-sm text-gray-500">
                              <HiClock className="text-primary" />
                              {item.duration}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600">{item.details}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* التحقق الثلاثي للمستخدم الحقيقي */}
              <TripleVerification />
            </div>
          </article>

          {/* سيناريو الهكر */}
          <article className="bg-white rounded-2xl shadow-lg border-2 border-red-100 overflow-hidden">
            <div className="p-8 flex flex-col gap-6">
              <div className="flex items-center gap-3 text-red-600 text-sm font-semibold uppercase tracking-widest">
                <HiLockClosed />
                سيناريو الهكر
              </div>
              <h2 className="text-3xl font-bold text-gray-900">{hackerScenario.title}</h2>
              <p className="text-gray-600 leading-relaxed text-lg">{hackerScenario.description}</p>
              
              <div className="space-y-4">
                {hackerScenario.steps.map((item, index) => (
                  <div key={index} className="bg-red-50 rounded-xl border border-red-100 p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-2xl">
                        {item.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{item.step}</h3>
                          {item.duration && item.duration !== '-' && (
                            <span className="flex items-center gap-1 text-sm text-red-600">
                              <HiClock />
                              {item.duration}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600">{item.details}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* التحقق الثلاثي للهكر */}
              <TripleVerification />
            </div>
          </article>

          {/* خلاصة الفكرة */}
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl shadow-md p-8 border border-primary/20">
            <div className="flex items-center gap-4 mb-6">
              <HiCheckCircle className="text-primary text-3xl" />
              <h2 className="text-3xl font-bold text-gray-900">خلاصة الفكرة</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <div className="flex items-start gap-3">
                <span className="text-primary mt-1 text-xl">✓</span>
                <p className="text-lg leading-relaxed">
                  <strong>التنبؤ الذكي يحمي المستخدم الحقيقي</strong> ويمنع الهكر من الوصول للحساب أو تنفيذ أي معاملة.
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-primary mt-1 text-xl">✓</span>
                <p className="text-lg leading-relaxed">
                  <strong>المعاملات الحساسة لها تحقق إضافي</strong> لضمان أقصى درجات الأمان (نقل ملكية مركبة، التحويلات، الصكوك، التوكيلات).
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-primary mt-1 text-xl">✓</span>
                <p className="text-lg leading-relaxed">
                  <strong>النظام لا يعود لطبيعته</strong> إلا بعد اجتياز التحقق الثلاثي من قبل المستخدم الأصلي، مما يضمن عدم تمكن أي شخص غير مصرح به من الوصول.
                </p>
              </div>
            </div>
          </div>

          {/* روابط إضافية */}
          <div className="bg-white rounded-2xl shadow-md p-8 border border-gray-100">
            <div className="flex flex-col lg:flex-row items-center gap-6">
              <div className="flex-1 space-y-3">
                <p className="text-primary font-semibold">جاهز للتجربة؟</p>
                <h3 className="text-2xl font-bold text-gray-900">شغّل محاكاة الهجوم من لوحة التحكم</h3>
                <p className="text-gray-600">
                  جرّب زر «تشغيل محاكاة هجوم» في /dashboard لتلاحظ كيف تتغير نقاط الثقة وعدد التنبيهات وفلترة الزمن خلال ثوانٍ.
                </p>
              </div>
              <div className="flex gap-4">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold shadow-lg hover:bg-primary-dark"
                >
                  <HiLightningBolt />
                  افتح لوحة التحكم
                </Link>
                <Link
                  href="/security"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-primary text-primary font-semibold hover:bg-primary/10"
                >
                  <HiUserGroup />
                  راقب مركز الأمن
                </Link>
              </div>
            </div>
          </div>

          <div className="text-center text-sm text-gray-500">
            جميع الأمثلة معلومات محاكاة للعرض ضمن هاكاثون Absher Neuron 2.0.
          </div>
        </div>
      </section>
    </div>
  )
}

