import { NextRequest, NextResponse } from 'next/server'
import { analyzeUserBehavior, TypingData, DeviceData } from '@/lib/ai/analyzeBehavior'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { typing, device } = body as { typing: TypingData; device: DeviceData }

    if (!typing || !device) {
      return NextResponse.json({ error: 'Missing typing or device data' }, { status: 400 })
    }

    const result = analyzeUserBehavior(typing, device)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Analysis error:', error)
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

