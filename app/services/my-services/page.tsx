'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  HiOutlineShieldCheck, 
  HiOutlineUserCircle, 
  HiOutlineDeviceMobile, 
  HiOutlineDocumentText, 
  HiOutlineCreditCard, 
  HiOutlineLocationMarker,
  HiOutlineArrowRight,
  HiOutlineCog
} from 'react-icons/hi'

export default function MyServicesPage() {
  const router = useRouter()

  const allServices = [
    { 
      title: 'معلوماتي', 
      description: 'مراجعة وتحديث بياناتك الشخصية', 
      icon: <HiOutlineUserCircle className="text-primary text-2xl" />,
      href: '/services/profile'
    },
    { 
      title: 'مركباتي', 
      description: 'إدارة المركبات والتجديد', 
      icon: <HiOutlineDeviceMobile className="text-primary text-2xl" />,
      href: '/services/vehicles'
    },
    { 
      title: 'الجوازات', 
      description: 'إصدار وتجديد الجوازات', 
      icon: <HiOutlineDocumentText className="text-primary text-2xl" />,
      href: '/services/passports'
    },
    { 
      title: 'المخالفات', 
      description: 'عرض وسداد المخالفات', 
      icon: <HiOutlineCreditCard className="text-primary text-2xl" />,
      href: '/services/fines'
    },
    { 
      title: 'المرور', 
      description: 'خدمات المرور والاستعلام', 
      icon: <HiOutlineLocationMarker className="text-primary text-2xl" />,
      href: '/services/traffic'
    },
    { 
      title: 'العمليات الحساسة', 
      description: 'عمليات تتطلب تحقق إضافي', 
      icon: <HiOutlineShieldCheck className="text-primary text-2xl" />,
      href: '/services/sensitive-operations'
    },
    { 
      title: 'الإعدادات', 
      description: 'إعدادات الحساب والتفضيلات', 
      icon: <HiOutlineCog className="text-primary text-2xl" />,
      href: '/services/settings'
    },
    { 
      title: 'خدماتي', 
      description: 'كل خدماتك في مكان واحد', 
      icon: <HiOutlineShieldCheck className="text-primary text-2xl" />,
      href: '/services/my-services'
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
            <h1 className="text-4xl md:text-5xl font-bold">خدماتي</h1>
            <p className="text-white/85 text-lg max-w-3xl mx-auto leading-relaxed mt-2">
              كل خدماتك في مكان واحد
            </p>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {allServices.map((service) => (
              <Link
                key={service.title}
                href={service.href}
                className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 space-y-3 hover:shadow-lg transition-shadow cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  {service.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900">{service.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{service.description}</p>
                <div className="flex items-center gap-2 text-primary text-sm font-semibold mt-2">
                  <span>عرض الخدمة</span>
                  <HiOutlineArrowRight className="text-lg" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

