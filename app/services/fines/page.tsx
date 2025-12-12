'use client'

import { useRouter } from 'next/navigation'
import { HiOutlineArrowRight, HiOutlineCreditCard, HiOutlineCalendar, HiOutlineLocationMarker, HiOutlineCheckCircle } from 'react-icons/hi'

export default function FinesPage() {
  const router = useRouter()

  const unpaidFines = [
    {
      id: 'F001',
      date: '2024-10-15',
      type: 'تجاوز السرعة',
      location: 'طريق الملك فهد - الرياض',
      amount: 300,
      plateNumber: 'أ ب ج 1234'
    },
    {
      id: 'F003',
      date: '2024-08-10',
      type: 'تجاوز إشارة حمراء',
      location: 'تقاطع الأمير سلطان - الدمام',
      amount: 500,
      plateNumber: 'د هـ و 5678'
    },
    {
      id: 'F004',
      date: '2024-07-05',
      type: 'ركن غير قانوني',
      location: 'شارع التحلية - جدة',
      amount: 100,
      plateNumber: 'أ ب ج 1234'
    }
  ]

  const totalAmount = unpaidFines.reduce((sum, fine) => sum + fine.amount, 0)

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
            <h1 className="text-4xl md:text-5xl font-bold">المخالفات</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              عرض وسداد المخالفات
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl border border-red-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-700 mb-1">إجمالي المخالفات غير المدفوعة</p>
                <p className="text-3xl font-bold text-red-900">{totalAmount} ريال</p>
                <p className="text-sm text-red-600 mt-1">عدد المخالفات: {unpaidFines.length}</p>
              </div>
              <HiOutlineCreditCard className="text-red-500 text-5xl" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">المخالفات غير المدفوعة</h2>
            <div className="space-y-4">
              {unpaidFines.map((fine, index) => (
                <div key={index} className="p-5 border border-gray-200 rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-lg font-bold text-gray-900">{fine.type}</p>
                      <p className="text-sm text-gray-600">رقم المخالفة: {fine.id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{fine.amount} ريال</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <HiOutlineCalendar className="text-gray-400" />
                      <span className="text-gray-600">التاريخ:</span>
                      <span className="font-semibold text-gray-900">{fine.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <HiOutlineLocationMarker className="text-gray-400" />
                      <span className="text-gray-600">الموقع:</span>
                      <span className="font-semibold text-gray-900">{fine.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <HiOutlineCreditCard className="text-gray-400" />
                      <span className="text-gray-600">لوحة:</span>
                      <span className="font-semibold text-gray-900">{fine.plateNumber}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => alert(`سيتم فتح صفحة سداد المخالفة ${fine.id} قريباً`)}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
                  >
                    <HiOutlineCheckCircle className="text-lg" />
                    سداد المخالفة
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

