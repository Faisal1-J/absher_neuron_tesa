'use client'

interface LayoutRTLProps {
  children: React.ReactNode
}

export default function LayoutRTL({ children }: LayoutRTLProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-grow">{children}</main>
    </div>
  )
}

