import { NextRequest, NextResponse } from 'next/server'
import { analyzeUserBehavior, TypingData, DeviceData, BehaviorData } from '@/lib/ai/analyzeBehavior'
import { captureDeviceInfo, fetchNetworkInfo } from '@/lib/ai/deviceCapture'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { typing, device, behavior } = body as { 
      typing: TypingData
      device?: DeviceData
      behavior?: BehaviorData
    }

    if (!typing) {
      return NextResponse.json({ error: 'Missing typing data' }, { status: 400 })
    }

    // Get device info if not provided
    let deviceData: DeviceData
    if (device) {
      deviceData = device
    } else {
      // Try to get device info (may fail on server-side)
      try {
        const deviceInfo = captureDeviceInfo()
        const networkInfo = await fetchNetworkInfo()
        deviceData = { ...deviceInfo, ...networkInfo }
      } catch (e) {
        // Fallback to default device data
        deviceData = {
          browser: 'unknown',
          language: 'ar',
          platform: 'unknown',
          timezone: 'Asia/Riyadh'
        }
      }
    }

    // Analyze behavior
    const result = analyzeUserBehavior(typing, deviceData, behavior)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Behavior analysis error:', error)
    return NextResponse.json(
      {
        error: 'Analysis failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST to analyze behavior.' },
    { status: 405 }
  )
}

