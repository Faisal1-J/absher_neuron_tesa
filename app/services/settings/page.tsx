'use client'

import { useRouter } from 'next/navigation'
import { HiOutlineArrowRight, HiOutlineCog, HiOutlineBell, HiOutlineLockClosed, HiOutlineGlobe, HiOutlineShieldCheck } from 'react-icons/hi'

export default function SettingsPage() {
  const router = useRouter()

  const settingsCategories = [
    {
      title: 'الأمان',
      icon: <HiOutlineShieldCheck className="text-primary text-2xl" />,
      items: [
        { label: 'كلمة المرور', description: 'تغيير كلمة المرور', action: () => alert('سيتم فتح صفحة تغيير كلمة المرور') },
        { label: 'التحقق بخطوتين', description: 'تفعيل أو تعطيل التحقق بخطوتين', action: () => alert('سيتم فتح إعدادات التحقق بخطوتين') },
        { label: 'جلسات نشطة', description: 'عرض وإدارة الجلسات النشطة', action: () => alert('سيتم فتح صفحة الجلسات النشطة') }
      ]
    },
    {
      title: 'الإشعارات',
      icon: <HiOutlineBell className="text-primary text-2xl" />,
      items: [
        { label: 'إشعارات البريد الإلكتروني', description: 'تفعيل أو تعطيل إشعارات البريد', action: () => alert('سيتم فتح إعدادات الإشعارات') },
        { label: 'إشعارات الرسائل النصية', description: 'تفعيل أو تعطيل إشعارات SMS', action: () => alert('سيتم فتح إعدادات الرسائل النصية') },
        { label: 'إشعارات الأمان', description: 'إشعارات محاولات الدخول والعمليات', action: () => alert('سيتم فتح إعدادات إشعارات الأمان') }
      ]
    },
    {
      title: 'الخصوصية',
      icon: <HiOutlineLockClosed className="text-primary text-2xl" />,
      items: [
        { label: 'مشاركة البيانات', description: 'إعدادات مشاركة البيانات مع الجهات المصرح بها', action: () => alert('سيتم فتح إعدادات مشاركة البيانات') },
        { label: 'سجل النشاط', description: 'عرض سجل جميع الأنشطة على الحساب', action: () => alert('سيتم فتح سجل النشاط') }
      ]
    },
    {
      title: 'عام',
      icon: <HiOutlineGlobe className="text-primary text-2xl" />,
      items: [
        { label: 'اللغة', description: 'اختر لغة الواجهة', action: () => alert('سيتم فتح إعدادات اللغة') },
        { label: 'المنطقة الزمنية', description: 'اختر المنطقة الزمنية', action: () => alert('سيتم فتح إعدادات المنطقة الزمنية') }
      ]
    }
  ]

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
            <h1 className="text-4xl md:text-5xl font-bold">الإعدادات</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              إعدادات الحساب والتفضيلات
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {settingsCategories.map((category, catIndex) => (
            <div key={catIndex} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-200">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  {category.icon}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{category.title}</h2>
              </div>
              
              <div className="space-y-3">
                {category.items.map((item, itemIndex) => (
                  <div
                    key={itemIndex}
                    onClick={item.action}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{item.label}</p>
                      <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    </div>
                    <HiOutlineArrowRight className="text-gray-400 text-xl" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

