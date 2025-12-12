'use client'

import { useRouter } from 'next/navigation'
import { HiOutlineArrowRight, HiOutlineLocationMarker, HiOutlineDocumentText, HiOutlineCalendar, HiOutlineExclamationCircle } from 'react-icons/hi'

export default function TrafficPage() {
  const router = useRouter()

  const violations = [
    {
      id: 'V001',
      date: '2024-10-15',
      type: 'تجاوز السرعة',
      location: 'طريق الملك فهد - الرياض',
      amount: 300,
      status: 'غير مدفوع'
    },
    {
      id: 'V002',
      date: '2024-09-22',
      type: 'عدم ربط حزام الأمان',
      location: 'طريق الخليج - جدة',
      amount: 150,
      status: 'مدفوع'
    },
    {
      id: 'V003',
      date: '2024-08-10',
      type: 'تجاوز إشارة حمراء',
      location: 'تقاطع الأمير سلطان - الدمام',
      amount: 500,
      status: 'غير مدفوع'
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
            <h1 className="text-4xl md:text-5xl font-bold">المرور</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              خدمات المرور والاستعلام
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">ملخص الخدمات</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-primary/10 rounded-xl">
                <HiOutlineDocumentText className="text-primary text-3xl mb-2" />
                <p className="font-semibold text-gray-900">استعلام عن المخالفات</p>
                <p className="text-sm text-gray-600">عرض جميع المخالفات المرورية</p>
              </div>
              <div className="p-4 bg-primary/10 rounded-xl">
                <HiOutlineLocationMarker className="text-primary text-3xl mb-2" />
                <p className="font-semibold text-gray-900">خدمات المركبات</p>
                <p className="text-sm text-gray-600">تجديد رخص المركبات</p>
              </div>
              <div className="p-4 bg-primary/10 rounded-xl">
                <HiOutlineCalendar className="text-primary text-3xl mb-2" />
                <p className="font-semibold text-gray-900">المواعيد</p>
                <p className="text-sm text-gray-600">حجز مواعيد المرور</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">سجل المخالفات</h2>
            <div className="space-y-4">
              {violations.map((violation, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <HiOutlineExclamationCircle className={`text-2xl ${
                        violation.status === 'غير مدفوع' ? 'text-red-500' : 'text-green-500'
                      }`} />
                      <div>
                        <p className="font-semibold text-gray-900">{violation.type}</p>
                        <p className="text-sm text-gray-600">رقم المخالفة: {violation.id}</p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${
                      violation.status === 'غير مدفوع' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {violation.status}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3 text-sm">
                    <div>
                      <p className="text-gray-600">التاريخ</p>
                      <p className="font-semibold text-gray-900">{violation.date}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">الموقع</p>
                      <p className="font-semibold text-gray-900">{violation.location}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">المبلغ</p>
                      <p className="font-semibold text-gray-900">{violation.amount} ريال</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

