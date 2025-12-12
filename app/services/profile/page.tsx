'use client'

import { useRouter } from 'next/navigation'
import { HiOutlineUserCircle, HiOutlineArrowRight, HiOutlineIdentification, HiOutlinePhone, HiOutlineGlobe } from 'react-icons/hi'

export default function ProfilePage() {
  const router = useRouter()

  const userInfo = {
    name: 'أحمد محمد العلي',
    id: '1234567890',
    phone: '+966501234567',
    nationality: 'سعودي',
    email: 'ahmed.ali@example.com',
    birthDate: '1985-05-15',
    address: 'الرياض، حي النخيل، شارع الملك فهد'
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
            <h1 className="text-4xl md:text-5xl font-bold">معلوماتي</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              مراجعة وتحديث بياناتك الشخصية
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 space-y-6">
            <div className="flex items-center gap-4 pb-6 border-b border-gray-200">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <HiOutlineUserCircle className="text-primary text-4xl" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{userInfo.name}</h2>
                <p className="text-gray-600">المواطن</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <HiOutlineIdentification className="text-primary text-2xl mt-1" />
                <div>
                  <p className="text-sm text-gray-600 mb-1">رقم الهوية الوطنية</p>
                  <p className="text-lg font-semibold text-gray-900">{userInfo.id}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <HiOutlinePhone className="text-primary text-2xl mt-1" />
                <div>
                  <p className="text-sm text-gray-600 mb-1">رقم الجوال</p>
                  <p className="text-lg font-semibold text-gray-900">{userInfo.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <HiOutlineGlobe className="text-primary text-2xl mt-1" />
                <div>
                  <p className="text-sm text-gray-600 mb-1">الجنسية</p>
                  <p className="text-lg font-semibold text-gray-900">{userInfo.nationality}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <HiOutlineUserCircle className="text-primary text-2xl mt-1" />
                <div>
                  <p className="text-sm text-gray-600 mb-1">البريد الإلكتروني</p>
                  <p className="text-lg font-semibold text-gray-900">{userInfo.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                <HiOutlineUserCircle className="text-primary text-2xl mt-1" />
                <div>
                  <p className="text-sm text-gray-600 mb-1">تاريخ الميلاد</p>
                  <p className="text-lg font-semibold text-gray-900">{userInfo.birthDate}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl md:col-span-2">
                <HiOutlineUserCircle className="text-primary text-2xl mt-1" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">العنوان</p>
                  <p className="text-lg font-semibold text-gray-900">{userInfo.address}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

