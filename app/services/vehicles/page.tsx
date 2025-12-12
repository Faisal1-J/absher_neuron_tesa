'use client'

import { useRouter } from 'next/navigation'
import { HiOutlineArrowRight, HiOutlineDeviceMobile, HiOutlineCalendar, HiOutlineCheckCircle } from 'react-icons/hi'

export default function VehiclesPage() {
  const router = useRouter()

  const vehicles = [
    {
      plateNumber: 'أ ب ج 1234',
      type: 'سيارة',
      model: 'تويوتا كامري 2020',
      expirationDate: '2025-12-31',
      status: 'نشط'
    },
    {
      plateNumber: 'د هـ و 5678',
      type: 'شاحنة',
      model: 'فورد F-150 2019',
      expirationDate: '2025-06-15',
      status: 'نشط'
    },
    {
      plateNumber: 'ز ح ط 9012',
      type: 'دراجة نارية',
      model: 'هوندا CBR 2021',
      expirationDate: '2024-11-20',
      status: 'منتهي'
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
            <h1 className="text-4xl md:text-5xl font-bold">مركباتي</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              إدارة المركبات والتجديد
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {vehicles.map((vehicle, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
                    <HiOutlineDeviceMobile className="text-primary text-3xl" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{vehicle.plateNumber}</h3>
                    <p className="text-gray-600">{vehicle.model}</p>
                  </div>
                </div>
                <div className={`px-4 py-2 rounded-lg font-semibold ${
                  vehicle.status === 'نشط' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {vehicle.status}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <HiOutlineDeviceMobile className="text-primary text-xl" />
                  <div>
                    <p className="text-sm text-gray-600">النوع</p>
                    <p className="font-semibold text-gray-900">{vehicle.type}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <HiOutlineCalendar className="text-primary text-xl" />
                  <div>
                    <p className="text-sm text-gray-600">تاريخ الانتهاء</p>
                    <p className="font-semibold text-gray-900">{vehicle.expirationDate}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <HiOutlineCheckCircle className="text-primary text-xl" />
                  <div>
                    <p className="text-sm text-gray-600">الحالة</p>
                    <p className="font-semibold text-gray-900">{vehicle.status}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

