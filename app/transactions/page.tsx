'use client'

import Link from 'next/link'
import { HiClipboardList, HiCreditCard, HiHome, HiBriefcase, HiPhone, HiShieldCheck, HiClock, HiEye } from 'react-icons/hi'

const transactions = [
  {
    icon: <HiClipboardList className="text-primary text-2xl" />,
    title: 'نقل ملكية مركبة',
    description: 'إجراء حساس يتطلب اتصال آلي إضافي للتحقق من هوية المالك الحقيقي قبل التنفيذ.',
  },
  {
    icon: <HiCreditCard className="text-primary text-2xl" />,
    title: 'التحويلات المالية',
    description: 'يتم تفعيل التحقق الثلاثي فوراً عند وجود خطر أو سلوك غير معتاد أثناء التحويل.',
  },
  {
    icon: <HiHome className="text-primary text-2xl" />,
    title: 'الصكوك والعقارات',
    description: 'تحقق مشدد مع اتصال آلي وتأكيد بيومتري لضمان صلاحية المالك.',
  },
  {
    icon: <HiBriefcase className="text-primary text-2xl" />,
    title: 'التوكيلات',
    description: 'تأكيد الموكّل عبر اتصال آلي قبل اعتماد التوكيل أو أي صلاحيات حساسة.',
  },
]

export default function TransactionsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-primary to-primary-dark text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-center">
          <p className="text-white/70 text-sm uppercase tracking-widest">Absher Neuron</p>
          <h1 className="text-4xl md:text-5xl font-bold">المعاملات الحساسة</h1>
          <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed">
            حماية المعاملات الحساسة عبر التنبؤ الذكي والتفعيل الفوري للتحقق الثلاثي (Face ID + اتصال آلي + كاميرا الوجه).
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-white rounded-2xl shadow-lg border border-primary/10 p-6 md:p-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-1 space-y-3">
                <h2 className="text-2xl font-bold text-gray-900">ما الذي يحدث عند تنفيذ معاملة حساسة؟</h2>
                <p className="text-gray-600">
                  بمجرد إدخال البيانات وتشغيل التحويل أو نقل الملكية، يعمل التنبؤ الذكي فوراً. إذا رُصد خطر، يتم التحقق الثلاثي دفعة واحدة خلال دقيقة لكل خطوة قبل السماح بالوصول.
                </p>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">✓</span>
                    التنبؤ الذكي يعمل لحظياً على السلوك والجهاز والموقع.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">✓</span>
                    التحقق الثلاثي: Face ID + اتصال آلي + كاميرا الوجه (كل خطوة ≤ دقيقة).
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-1">✓</span>
                    إذا فشل التحقق: إيقاف فوري + SMS للمستخدم الأصلي لتغيير كلمة المرور.
                  </li>
                </ul>
              </div>
              <div className="w-full md:w-80 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl border border-primary/20 p-6 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 text-center">التحقق الثلاثي</h3>
                <div className="flex items-center justify-center gap-4">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xl">
                      <HiShieldCheck />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">Face ID</span>
                  </div>
                  <div className="text-primary text-xl">+</div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xl">
                      <HiPhone />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">اتصال آلي</span>
                  </div>
                  <div className="text-primary text-xl">+</div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xl">
                      <HiEye />
                    </div>
                    <span className="text-xs font-semibold text-gray-700">كاميرا الوجه</span>
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                  <HiClock className="text-primary" />
                  <span>كل خطوة ≤ 1 دقيقة</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {transactions.map((item) => (
              <div key={item.title} className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-md border border-primary/10 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 space-y-2">
              <h3 className="text-xl font-bold text-gray-900">عند رصد خطر</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                يتم إيقاف الجلسة فوراً، تفعيل التحقق الثلاثي، وإرسال SMS للمستخدم الأصلي لتغيير كلمة المرور. لا يتم الوصول لأي معاملة قبل إكمال التحقق.
              </p>
            </div>
            <Link
              href="/triple-verification"
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-primary text-white font-semibold shadow-lg hover:bg-primary-dark transition-colors"
            >
              شاهد التحقق الثلاثي
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

