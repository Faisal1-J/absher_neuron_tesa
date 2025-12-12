// Client-side only device capture
// This file should ONLY be imported in client components

export interface DeviceData {
  browser: string
  language: string
  platform: string
  timezone: string
  ip?: string
  country?: string
  city?: string
  isp?: string
  isVPN?: boolean
  isProxy?: boolean
}

// Capture device info from browser
// This function MUST only be called in browser/client-side code
export function captureDeviceInfo(): DeviceData {
  // Safety check for browser environment
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    // Return default values if called in server-side
    return {
      browser: 'unknown',
      language: 'en',
      platform: 'unknown',
      timezone: 'UTC',
    }
  }

  try {
    const userAgent = navigator.userAgent.toLowerCase()
    let browser = 'unknown'

    if (userAgent.includes('chrome') && !userAgent.includes('edge')) {
      browser = 'chrome'
    } else if (userAgent.includes('safari') && !userAgent.includes('chrome')) {
      browser = 'safari'
    } else if (userAgent.includes('edge')) {
      browser = 'edge'
    } else if (userAgent.includes('firefox')) {
      browser = 'firefox'
    }

    const language = navigator.language ? navigator.language.split('-')[0] : 'en'
    const platform = navigator.platform || 'unknown'
    
    let timezone = 'UTC'
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch (e) {
      // Fallback if timezone detection fails
      timezone = 'UTC'
    }

    return {
      browser,
      language,
      platform,
      timezone,
      // IP and network info will be fetched separately via API
    }
  } catch (error) {
    console.error('Error capturing device info:', error)
    return {
      browser: 'unknown',
      language: 'en',
      platform: 'unknown',
      timezone: 'UTC',
    }
  }
}

// Fetch IP and network information
export async function fetchNetworkInfo(): Promise<{
  ip?: string
  country?: string
  city?: string
  isp?: string
  isVPN?: boolean
  isProxy?: boolean
}> {
  try {
    // Using ipapi.co for IP geolocation (free tier)
    const response = await fetch('https://ipapi.co/json/')
    const data = await response.json()
    
    return {
      ip: data.ip || 'unknown',
      country: data.country_name || 'unknown',
      city: data.city || 'unknown',
      isp: data.org || 'unknown',
      isVPN: data.vpn === true || false,
      isProxy: data.proxy === true || false,
    }
  } catch (error) {
    console.error('Error fetching network info:', error)
    // Fallback: simulate suspicious network
    return {
      ip: 'unknown',
      country: 'unknown',
      city: 'unknown',
      isp: 'unknown',
      isVPN: false,
      isProxy: false,
    }
  }
}

