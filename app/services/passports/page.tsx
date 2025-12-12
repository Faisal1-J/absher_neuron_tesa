'use client'

import { useRouter } from 'next/navigation'
import { HiOutlineArrowRight, HiOutlineDocumentText, HiOutlineCalendar, HiOutlineCheckCircle, HiOutlineRefresh } from 'react-icons/hi'

export default function PassportsPage() {
  const router = useRouter()

  const passportInfo = {
    number: 'A12345678',
    issueDate: '2020-01-15',
    expirationDate: '2025-01-14',
    status: 'نشط',
    type: 'عادي'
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
            <h1 className="text-4xl md:text-5xl font-bold">الجوازات</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              إصدار وتجديد الجوازات
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                <HiOutlineDocumentText className="text-primary text-3xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">معلومات الجواز</h2>
                <p className="text-gray-600">تفاصيل جواز السفر الحالي</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-2">رقم الجواز</p>
                <p className="text-xl font-bold text-gray-900">{passportInfo.number}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-2">النوع</p>
                <p className="text-xl font-bold text-gray-900">{passportInfo.type}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-2">تاريخ الإصدار</p>
                <p className="text-xl font-bold text-gray-900">{passportInfo.issueDate}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-600 mb-2">تاريخ الانتهاء</p>
                <p className="text-xl font-bold text-gray-900">{passportInfo.expirationDate}</p>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl md:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">الحالة</p>
                    <p className="text-xl font-bold text-gray-900">{passportInfo.status}</p>
                  </div>
                  <div className={`px-4 py-2 rounded-lg font-semibold ${
                    passportInfo.status === 'نشط' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    <HiOutlineCheckCircle className="text-2xl" />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => alert('سيتم فتح صفحة تجديد الجواز قريباً')}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-dark transition-colors shadow-lg"
            >
              <HiOutlineRefresh className="text-lg" />
              تجديد جواز
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

