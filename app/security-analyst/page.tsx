'use client'

import { useState, useMemo } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import {
  HiFire,
  HiLocationMarker,
  HiDeviceMobile,
  HiViewBoards,
  HiChartSquareBar,
  HiSearch,
  HiX,
  HiCheckCircle,
  HiExclamationCircle,
  HiClock,
  HiUser,
  HiShieldCheck,
} from 'react-icons/hi'

const threatSummary = [
  { label: 'حسابات عالية الخطورة', value: 32, tone: 'text-red-600', bg: 'bg-red-50' },
  { label: 'محاولات دخول مشبوهة / 24 ساعة', value: 148, tone: 'text-yellow-600', bg: 'bg-yellow-50' },
  { label: 'أجهزة جديدة تحتاج مراجعة', value: 27, tone: 'text-primary', bg: 'bg-primary/10' },
]

const recentAttempts = [
  { id: 'ALR-5021', location: 'الرياض، السعودية', device: 'iOS • Safari', risk: 'High' },
  { id: 'ALR-5022', location: 'برلين، ألمانيا', device: 'Windows • Chrome', risk: 'Medium' },
  { id: 'ALR-5023', location: 'جدة، السعودية', device: 'Android • Edge', risk: 'Low' },
]

const alerts = [
  { type: 'Impossible Travel', accounts: 4, status: 'مفتوح' },
  { type: 'تعدد أجهزة', accounts: 12, status: 'قيد التحقيق' },
  { type: 'مشاركة هوية', accounts: 2, status: 'تم التصعيد' },
]

const activityLog = [
  { time: '12:40', action: 'إيقاف جلسة', owner: 'SOC-03', result: 'تم التحويل لمركز أمن الهوية' },
  { time: '11:25', action: 'تفعيل تحقق متعدد', owner: 'النظام', result: 'تم إبلاغ المواطن' },
  { time: '10:10', action: 'مراجعة أجهزة', owner: 'SOC-01', result: 'تم قبول الجهاز' },
]

// Mock data for operations with issues
const operationsWithIssues = [
  {
    operationNumber: 'OP-2024-001234',
    citizenId: '1234567890',
    issueType: 'محاولة دخول مشبوهة',
    riskLevel: 'High',
    status: 'قيد المراجعة',
    reportedAt: '2024-01-15 14:30',
    description: 'تم رصد محاولة دخول من جهاز جديد في موقع جغرافي مختلف عن الموقع المعتاد. نمط الكتابة يختلف بنسبة 68%.',
    location: 'برلين، ألمانيا',
    device: 'Windows • Chrome',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.15,
  },
  {
    operationNumber: 'OP-2024-001235',
    citizenId: '1234567891',
    issueType: 'استخدام VPN مشبوه',
    riskLevel: 'Medium',
    status: 'قيد المراجعة',
    reportedAt: '2024-01-15 13:20',
    description: 'تم رصد استخدام VPN أثناء محاولة الوصول إلى خدمات حساسة. الموقع الجغرافي غير متطابق مع السجل.',
    location: 'Unknown (VPN)',
    device: 'iOS • Safari',
    previousLocation: 'جدة، السعودية',
    aiScore: 0.35,
  },
  {
    operationNumber: 'OP-2024-001236',
    citizenId: '1234567892',
    issueType: 'تعدد أجهزة غير معتاد',
    riskLevel: 'Medium',
    status: 'مفتوح',
    reportedAt: '2024-01-15 12:15',
    description: 'تم رصد تسجيل دخول من 5 أجهزة مختلفة خلال ساعة واحدة. قد يشير إلى مشاركة الحساب.',
    location: 'الرياض، السعودية',
    device: 'Multiple Devices',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.42,
  },
  {
    operationNumber: 'OP-2024-001237',
    citizenId: '1234567893',
    issueType: 'سلوك كتابة غير معتاد',
    riskLevel: 'High',
    status: 'قيد المراجعة',
    reportedAt: '2024-01-15 11:00',
    description: 'نمط الكتابة يختلف بنسبة 75% عن السلوك المعتاد. قد يشير إلى شخص آخر يستخدم الحساب.',
    location: 'دبي، الإمارات',
    device: 'Android • Edge',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.18,
  },
  {
    operationNumber: 'OP-2024-001238',
    citizenId: '1234567894',
    issueType: 'Impossible Travel',
    riskLevel: 'High',
    status: 'مفتوح',
    reportedAt: '2024-01-15 10:45',
    description: 'تم رصد انتقال غير منطقي من الرياض إلى لندن خلال 8 دقائق. مستحيل جسدياً.',
    location: 'لندن، المملكة المتحدة',
    device: 'Mac • Safari',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.12,
  },
]

function SecurityAnalystContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOperation, setSelectedOperation] = useState<typeof operationsWithIssues[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const filteredOperations = useMemo(() => {
    if (!searchQuery.trim()) return operationsWithIssues
    const query = searchQuery.toLowerCase()
    return operationsWithIssues.filter(
      (op) =>
        op.operationNumber.toLowerCase().includes(query) ||
        op.citizenId.includes(query) ||
        op.issueType.toLowerCase().includes(query)
    )
  }, [searchQuery])

  const handleOperationClick = (operation: typeof operationsWithIssues[0]) => {
    setSelectedOperation(operation)
    setShowDetails(true)
  }

  const handleResolve = (operationNumber: string) => {
    alert(`تم حل المشكلة للعملية ${operationNumber}`)
    setShowDetails(false)
    setSelectedOperation(null)
  }

  const handleEscalate = (operationNumber: string) => {
    alert(`تم رفع طلب للعملية ${operationNumber}`)
    setShowDetails(false)
    setSelectedOperation(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-10">
        <header>
          <p className="text-sm text-gray-400">Absher Neuron › لوحة المحلل الأمني</p>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">مركز مراقبة التهديدات</h1>
          <p className="text-gray-600 mt-2">
            هذه الواجهة تعرض مؤشرات أمنية فقط ولا تحتوي على بيانات شخصية أو معاملات مدنية.
          </p>
        </header>

        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <HiSearch className="text-primary text-2xl" />
            <h2 className="text-xl font-semibold text-gray-900">البحث برقم العملية</h2>
          </div>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <HiSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث برقم العملية (مثال: OP-2024-001234) أو رقم الهوية الوطنية"
                className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <HiX />
                </button>
              )}
            </div>
          </div>
          {searchQuery && (
            <p className="text-sm text-gray-500 mt-2">
              تم العثور على {filteredOperations.length} عملية
            </p>
          )}
        </div>

        {/* Operations with Issues List */}
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <HiExclamationCircle className="text-red-500 text-2xl" />
              <h2 className="text-xl font-semibold text-gray-900">
                العمليات التي لديها مشاكل ({operationsWithIssues.length})
              </h2>
            </div>
          </div>
          <div className="space-y-3">
            {filteredOperations.map((operation) => (
              <div
                key={operation.operationNumber}
                onClick={() => handleOperationClick(operation)}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-bold text-lg text-primary">{operation.operationNumber}</p>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          operation.riskLevel === 'High'
                            ? 'bg-red-100 text-red-700'
                            : operation.riskLevel === 'Medium'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {operation.riskLevel === 'High' ? 'عالي' : operation.riskLevel === 'Medium' ? 'متوسط' : 'منخفض'}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                        {operation.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-1">
                      <span className="font-semibold">نوع المشكلة:</span> {operation.issueType}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-semibold">رقم الهوية:</span> {operation.citizenId}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">تاريخ البلاغ:</span> {operation.reportedAt}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-gray-500 mb-1">نقاط AI</p>
                    <p className={`text-lg font-bold ${
                      operation.aiScore < 0.2 ? 'text-red-600' : operation.aiScore < 0.4 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {operation.aiScore.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {filteredOperations.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <HiSearch className="text-4xl mx-auto mb-2 text-gray-300" />
                <p>لم يتم العثور على عمليات تطابق البحث</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {threatSummary.map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border ${item.bg} ${item.tone} p-5 shadow-sm flex flex-col gap-2`}
            >
              <p className="text-sm">{item.label}</p>
              <p className="text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <HiFire className="text-red-500 text-2xl" />
              <h2 className="text-xl font-semibold text-gray-900">آخر محاولات الدخول</h2>
            </div>
            <div className="space-y-4">
              {recentAttempts.map((attempt) => (
                <div key={attempt.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{attempt.id}</p>
                    <p className="text-gray-500 flex items-center gap-1">
                      <HiLocationMarker className="text-gray-400" />
                      {attempt.location}
                    </p>
                    <p className="text-gray-500 flex items-center gap-1">
                      <HiDeviceMobile className="text-gray-400" />
                      {attempt.device}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      attempt.risk === 'High'
                        ? 'bg-red-100 text-red-700'
                        : attempt.risk === 'Medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {attempt.risk}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <HiViewBoards className="text-primary text-2xl" />
              <h2 className="text-xl font-semibold text-gray-900">قائمة التنبيهات</h2>
            </div>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.type} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{alert.type}</p>
                    <p className="text-gray-500">الحسابات المتأثرة: {alert.accounts}</p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">
                    {alert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <HiChartSquareBar className="text-primary text-2xl" />
            <h2 className="text-xl font-semibold text-gray-900">سجل النشاط الأمني</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-4 py-2">الوقت</th>
                  <th className="px-4 py-2">الإجراء</th>
                  <th className="px-4 py-2">منفذ الإجراء</th>
                  <th className="px-4 py-2">النتيجة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activityLog.map((log) => (
                  <tr key={`${log.time}-${log.action}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">{log.time}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{log.action}</td>
                    <td className="px-4 py-3 text-gray-600">{log.owner}</td>
                    <td className="px-4 py-3 text-gray-500">{log.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Operation Details Modal */}
      {showDetails && selectedOperation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4" onClick={() => setShowDetails(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">تفاصيل المشكلة</h3>
                <p className="text-primary font-semibold mt-1">{selectedOperation.operationNumber}</p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                <HiX />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">رقم الهوية الوطنية</p>
                <p className="font-semibold text-gray-900">{selectedOperation.citizenId}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">نوع المشكلة</p>
                <p className="font-semibold text-gray-900">{selectedOperation.issueType}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">مستوى الخطورة</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    selectedOperation.riskLevel === 'High'
                      ? 'bg-red-100 text-red-700'
                      : selectedOperation.riskLevel === 'Medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {selectedOperation.riskLevel === 'High' ? 'عالي' : selectedOperation.riskLevel === 'Medium' ? 'متوسط' : 'منخفض'}
                </span>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">الحالة</p>
                <p className="font-semibold text-gray-900">{selectedOperation.status}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">تاريخ البلاغ</p>
                <p className="font-semibold text-gray-900">{selectedOperation.reportedAt}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">نقاط AI</p>
                <p className={`text-xl font-bold ${
                  selectedOperation.aiScore < 0.2 ? 'text-red-600' : selectedOperation.aiScore < 0.4 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {selectedOperation.aiScore.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <p className="text-sm font-semibold text-blue-900 mb-2">وصف المشكلة:</p>
              <p className="text-gray-700">{selectedOperation.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                  <HiLocationMarker className="text-gray-400" />
                  الموقع الحالي
                </p>
                <p className="font-semibold text-gray-900">{selectedOperation.location}</p>
                <p className="text-sm text-gray-600 mt-1">الجهاز: {selectedOperation.device}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                  <HiLocationMarker className="text-gray-400" />
                  آخر موقع معروف
                </p>
                <p className="font-semibold text-gray-900">{selectedOperation.previousLocation}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <button
                onClick={() => handleResolve(selectedOperation.operationNumber)}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                <HiCheckCircle />
                حل المشكلة
              </button>
              <button
                onClick={() => handleEscalate(selectedOperation.operationNumber)}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
              >
                <HiExclamationCircle />
                رفع طلب
              </button>
              <button
                onClick={() => setShowDetails(false)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function SecurityAnalystPage() {
  return (
    <ProtectedRoute requiredRole="analyst">
      <SecurityAnalystContent />
    </ProtectedRoute>
  )
}


import { useState, useMemo } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import {
  HiFire,
  HiLocationMarker,
  HiDeviceMobile,
  HiViewBoards,
  HiChartSquareBar,
  HiSearch,
  HiX,
  HiCheckCircle,
  HiExclamationCircle,
  HiClock,
  HiUser,
  HiShieldCheck,
} from 'react-icons/hi'

const threatSummary = [
  { label: 'حسابات عالية الخطورة', value: 32, tone: 'text-red-600', bg: 'bg-red-50' },
  { label: 'محاولات دخول مشبوهة / 24 ساعة', value: 148, tone: 'text-yellow-600', bg: 'bg-yellow-50' },
  { label: 'أجهزة جديدة تحتاج مراجعة', value: 27, tone: 'text-primary', bg: 'bg-primary/10' },
]

const recentAttempts = [
  { id: 'ALR-5021', location: 'الرياض، السعودية', device: 'iOS • Safari', risk: 'High' },
  { id: 'ALR-5022', location: 'برلين، ألمانيا', device: 'Windows • Chrome', risk: 'Medium' },
  { id: 'ALR-5023', location: 'جدة، السعودية', device: 'Android • Edge', risk: 'Low' },
]

const alerts = [
  { type: 'Impossible Travel', accounts: 4, status: 'مفتوح' },
  { type: 'تعدد أجهزة', accounts: 12, status: 'قيد التحقيق' },
  { type: 'مشاركة هوية', accounts: 2, status: 'تم التصعيد' },
]

const activityLog = [
  { time: '12:40', action: 'إيقاف جلسة', owner: 'SOC-03', result: 'تم التحويل لمركز أمن الهوية' },
  { time: '11:25', action: 'تفعيل تحقق متعدد', owner: 'النظام', result: 'تم إبلاغ المواطن' },
  { time: '10:10', action: 'مراجعة أجهزة', owner: 'SOC-01', result: 'تم قبول الجهاز' },
]

// Mock data for operations with issues
const operationsWithIssues = [
  {
    operationNumber: 'OP-2024-001234',
    citizenId: '1234567890',
    issueType: 'محاولة دخول مشبوهة',
    riskLevel: 'High',
    status: 'قيد المراجعة',
    reportedAt: '2024-01-15 14:30',
    description: 'تم رصد محاولة دخول من جهاز جديد في موقع جغرافي مختلف عن الموقع المعتاد. نمط الكتابة يختلف بنسبة 68%.',
    location: 'برلين، ألمانيا',
    device: 'Windows • Chrome',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.15,
  },
  {
    operationNumber: 'OP-2024-001235',
    citizenId: '1234567891',
    issueType: 'استخدام VPN مشبوه',
    riskLevel: 'Medium',
    status: 'قيد المراجعة',
    reportedAt: '2024-01-15 13:20',
    description: 'تم رصد استخدام VPN أثناء محاولة الوصول إلى خدمات حساسة. الموقع الجغرافي غير متطابق مع السجل.',
    location: 'Unknown (VPN)',
    device: 'iOS • Safari',
    previousLocation: 'جدة، السعودية',
    aiScore: 0.35,
  },
  {
    operationNumber: 'OP-2024-001236',
    citizenId: '1234567892',
    issueType: 'تعدد أجهزة غير معتاد',
    riskLevel: 'Medium',
    status: 'مفتوح',
    reportedAt: '2024-01-15 12:15',
    description: 'تم رصد تسجيل دخول من 5 أجهزة مختلفة خلال ساعة واحدة. قد يشير إلى مشاركة الحساب.',
    location: 'الرياض، السعودية',
    device: 'Multiple Devices',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.42,
  },
  {
    operationNumber: 'OP-2024-001237',
    citizenId: '1234567893',
    issueType: 'سلوك كتابة غير معتاد',
    riskLevel: 'High',
    status: 'قيد المراجعة',
    reportedAt: '2024-01-15 11:00',
    description: 'نمط الكتابة يختلف بنسبة 75% عن السلوك المعتاد. قد يشير إلى شخص آخر يستخدم الحساب.',
    location: 'دبي، الإمارات',
    device: 'Android • Edge',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.18,
  },
  {
    operationNumber: 'OP-2024-001238',
    citizenId: '1234567894',
    issueType: 'Impossible Travel',
    riskLevel: 'High',
    status: 'مفتوح',
    reportedAt: '2024-01-15 10:45',
    description: 'تم رصد انتقال غير منطقي من الرياض إلى لندن خلال 8 دقائق. مستحيل جسدياً.',
    location: 'لندن، المملكة المتحدة',
    device: 'Mac • Safari',
    previousLocation: 'الرياض، السعودية',
    aiScore: 0.12,
  },
]

function SecurityAnalystContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOperation, setSelectedOperation] = useState<typeof operationsWithIssues[0] | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const filteredOperations = useMemo(() => {
    if (!searchQuery.trim()) return operationsWithIssues
    const query = searchQuery.toLowerCase()
    return operationsWithIssues.filter(
      (op) =>
        op.operationNumber.toLowerCase().includes(query) ||
        op.citizenId.includes(query) ||
        op.issueType.toLowerCase().includes(query)
    )
  }, [searchQuery])

  const handleOperationClick = (operation: typeof operationsWithIssues[0]) => {
    setSelectedOperation(operation)
    setShowDetails(true)
  }

  const handleResolve = (operationNumber: string) => {
    alert(`تم حل المشكلة للعملية ${operationNumber}`)
    setShowDetails(false)
    setSelectedOperation(null)
  }

  const handleEscalate = (operationNumber: string) => {
    alert(`تم رفع طلب للعملية ${operationNumber}`)
    setShowDetails(false)
    setSelectedOperation(null)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-10">
        <header>
          <p className="text-sm text-gray-400">Absher Neuron › لوحة المحلل الأمني</p>
          <h1 className="text-3xl font-bold text-gray-900 mt-1">مركز مراقبة التهديدات</h1>
          <p className="text-gray-600 mt-2">
            هذه الواجهة تعرض مؤشرات أمنية فقط ولا تحتوي على بيانات شخصية أو معاملات مدنية.
          </p>
        </header>

        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <HiSearch className="text-primary text-2xl" />
            <h2 className="text-xl font-semibold text-gray-900">البحث برقم العملية</h2>
          </div>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <HiSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث برقم العملية (مثال: OP-2024-001234) أو رقم الهوية الوطنية"
                className="w-full pr-10 pl-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <HiX />
                </button>
              )}
            </div>
          </div>
          {searchQuery && (
            <p className="text-sm text-gray-500 mt-2">
              تم العثور على {filteredOperations.length} عملية
            </p>
          )}
        </div>

        {/* Operations with Issues List */}
        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <HiExclamationCircle className="text-red-500 text-2xl" />
              <h2 className="text-xl font-semibold text-gray-900">
                العمليات التي لديها مشاكل ({operationsWithIssues.length})
              </h2>
            </div>
          </div>
          <div className="space-y-3">
            {filteredOperations.map((operation) => (
              <div
                key={operation.operationNumber}
                onClick={() => handleOperationClick(operation)}
                className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 cursor-pointer transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-bold text-lg text-primary">{operation.operationNumber}</p>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          operation.riskLevel === 'High'
                            ? 'bg-red-100 text-red-700'
                            : operation.riskLevel === 'Medium'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {operation.riskLevel === 'High' ? 'عالي' : operation.riskLevel === 'Medium' ? 'متوسط' : 'منخفض'}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                        {operation.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-1">
                      <span className="font-semibold">نوع المشكلة:</span> {operation.issueType}
                    </p>
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="font-semibold">رقم الهوية:</span> {operation.citizenId}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">تاريخ البلاغ:</span> {operation.reportedAt}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-gray-500 mb-1">نقاط AI</p>
                    <p className={`text-lg font-bold ${
                      operation.aiScore < 0.2 ? 'text-red-600' : operation.aiScore < 0.4 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {operation.aiScore.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {filteredOperations.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <HiSearch className="text-4xl mx-auto mb-2 text-gray-300" />
                <p>لم يتم العثور على عمليات تطابق البحث</p>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {threatSummary.map((item) => (
            <div
              key={item.label}
              className={`rounded-2xl border ${item.bg} ${item.tone} p-5 shadow-sm flex flex-col gap-2`}
            >
              <p className="text-sm">{item.label}</p>
              <p className="text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <HiFire className="text-red-500 text-2xl" />
              <h2 className="text-xl font-semibold text-gray-900">آخر محاولات الدخول</h2>
            </div>
            <div className="space-y-4">
              {recentAttempts.map((attempt) => (
                <div key={attempt.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{attempt.id}</p>
                    <p className="text-gray-500 flex items-center gap-1">
                      <HiLocationMarker className="text-gray-400" />
                      {attempt.location}
                    </p>
                    <p className="text-gray-500 flex items-center gap-1">
                      <HiDeviceMobile className="text-gray-400" />
                      {attempt.device}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      attempt.risk === 'High'
                        ? 'bg-red-100 text-red-700'
                        : attempt.risk === 'Medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}
                  >
                    {attempt.risk}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <HiViewBoards className="text-primary text-2xl" />
              <h2 className="text-xl font-semibold text-gray-900">قائمة التنبيهات</h2>
            </div>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.type} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-900">{alert.type}</p>
                    <p className="text-gray-500">الحسابات المتأثرة: {alert.accounts}</p>
                  </div>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary/10 text-primary">
                    {alert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <HiChartSquareBar className="text-primary text-2xl" />
            <h2 className="text-xl font-semibold text-gray-900">سجل النشاط الأمني</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-gray-50 text-gray-500 uppercase text-xs">
                <tr>
                  <th className="px-4 py-2">الوقت</th>
                  <th className="px-4 py-2">الإجراء</th>
                  <th className="px-4 py-2">منفذ الإجراء</th>
                  <th className="px-4 py-2">النتيجة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activityLog.map((log) => (
                  <tr key={`${log.time}-${log.action}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">{log.time}</td>
                    <td className="px-4 py-3 font-semibold text-gray-900">{log.action}</td>
                    <td className="px-4 py-3 text-gray-600">{log.owner}</td>
                    <td className="px-4 py-3 text-gray-500">{log.result}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Operation Details Modal */}
      {showDetails && selectedOperation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4" onClick={() => setShowDetails(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">تفاصيل المشكلة</h3>
                <p className="text-primary font-semibold mt-1">{selectedOperation.operationNumber}</p>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                <HiX />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">رقم الهوية الوطنية</p>
                <p className="font-semibold text-gray-900">{selectedOperation.citizenId}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">نوع المشكلة</p>
                <p className="font-semibold text-gray-900">{selectedOperation.issueType}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">مستوى الخطورة</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                    selectedOperation.riskLevel === 'High'
                      ? 'bg-red-100 text-red-700'
                      : selectedOperation.riskLevel === 'Medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-green-100 text-green-700'
                  }`}
                >
                  {selectedOperation.riskLevel === 'High' ? 'عالي' : selectedOperation.riskLevel === 'Medium' ? 'متوسط' : 'منخفض'}
                </span>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">الحالة</p>
                <p className="font-semibold text-gray-900">{selectedOperation.status}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">تاريخ البلاغ</p>
                <p className="font-semibold text-gray-900">{selectedOperation.reportedAt}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-1">نقاط AI</p>
                <p className={`text-xl font-bold ${
                  selectedOperation.aiScore < 0.2 ? 'text-red-600' : selectedOperation.aiScore < 0.4 ? 'text-yellow-600' : 'text-green-600'
                }`}>
                  {selectedOperation.aiScore.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <p className="text-sm font-semibold text-blue-900 mb-2">وصف المشكلة:</p>
              <p className="text-gray-700">{selectedOperation.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                  <HiLocationMarker className="text-gray-400" />
                  الموقع الحالي
                </p>
                <p className="font-semibold text-gray-900">{selectedOperation.location}</p>
                <p className="text-sm text-gray-600 mt-1">الجهاز: {selectedOperation.device}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-500 mb-2 flex items-center gap-2">
                  <HiLocationMarker className="text-gray-400" />
                  آخر موقع معروف
                </p>
                <p className="font-semibold text-gray-900">{selectedOperation.previousLocation}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <button
                onClick={() => handleResolve(selectedOperation.operationNumber)}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                <HiCheckCircle />
                حل المشكلة
              </button>
              <button
                onClick={() => handleEscalate(selectedOperation.operationNumber)}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
              >
                <HiExclamationCircle />
                رفع طلب
              </button>
              <button
                onClick={() => setShowDetails(false)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function SecurityAnalystPage() {
  return (
    <ProtectedRoute requiredRole="analyst">
      <SecurityAnalystContent />
    </ProtectedRoute>
  )
}

