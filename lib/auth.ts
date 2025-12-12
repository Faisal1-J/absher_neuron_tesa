export type UserRole = 'citizen' | 'analyst' | 'admin'
export type ThreatLevel = 'LOW' | 'MEDIUM' | 'HIGH'

// Authentication state management using localStorage
export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem('absher-authenticated') === 'true'
  } catch {
    return false
  }
}

export function setAuthenticated(value: boolean): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('absher-authenticated', value.toString())
  } catch (e) {
    console.error('Failed to set authentication:', e)
  }
}

export function getUserRole(): UserRole | null {
  if (typeof window === 'undefined') return null
  try {
    const role = localStorage.getItem('absher-user-role')
    return role as UserRole | null
  } catch {
    return null
  }
}

export function setUserRole(role: UserRole): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('absher-user-role', role)
  } catch (e) {
    console.error('Failed to set user role:', e)
  }
}

export function getThreatLevel(): ThreatLevel | null {
  if (typeof window === 'undefined') return null
  try {
    const level = localStorage.getItem('absher-threat-level')
    return level as ThreatLevel | null
  } catch {
    return null
  }
}

export function setThreatLevel(level: ThreatLevel): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('absher-threat-level', level)
  } catch (e) {
    console.error('Failed to set threat level:', e)
  }
}

export function getCitizenMonitorFlag(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem('absher-citizen-monitor') === 'true'
  } catch {
    return false
  }
}

export function setCitizenMonitorFlag(value: boolean): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('absher-citizen-monitor', value.toString())
  } catch (e) {
    console.error('Failed to set citizen monitor flag:', e)
  }
}

export interface SessionData {
  verificationPassed: boolean
  lastVerification: number | null
  riskLevel: ThreatLevel | null
}

export function getSession(): SessionData {
  if (typeof window === 'undefined') {
    return { verificationPassed: false, lastVerification: null, riskLevel: null }
  }
  try {
    const verificationPassed = localStorage.getItem('absher-verification-passed') === 'true'
    const lastVerification = localStorage.getItem('absher-last-verification')
    const riskLevel = localStorage.getItem('absher-session-risk-level') as ThreatLevel | null
    
    return {
      verificationPassed,
      lastVerification: lastVerification ? parseInt(lastVerification, 10) : null,
      riskLevel
    }
  } catch {
    return { verificationPassed: false, lastVerification: null, riskLevel: null }
  }
}

export function setSession(session: Partial<SessionData>): void {
  if (typeof window === 'undefined') return
  try {
    if (session.verificationPassed !== undefined) {
      localStorage.setItem('absher-verification-passed', session.verificationPassed.toString())
    }
    if (session.lastVerification !== undefined) {
      if (session.lastVerification !== null) {
        localStorage.setItem('absher-last-verification', session.lastVerification.toString())
      } else {
        localStorage.removeItem('absher-last-verification')
      }
    }
    if (session.riskLevel !== undefined) {
      if (session.riskLevel !== null) {
        localStorage.setItem('absher-session-risk-level', session.riskLevel)
      } else {
        localStorage.removeItem('absher-session-risk-level')
      }
    }
  } catch (e) {
    console.error('Failed to set session:', e)
  }
}

// Risk Score Management
export function getRiskScore(): number {
  if (typeof window === 'undefined') return 0
  try {
    const score = localStorage.getItem('absher-risk-score')
    return score ? parseFloat(score) : 0
  } catch {
    return 0
  }
}

export function setRiskScore(score: number): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('absher-risk-score', score.toString())
  } catch (e) {
    console.error('Failed to set risk score:', e)
  }
}

export function increaseRiskScore(amount: number): void {
  const current = getRiskScore()
  setRiskScore(Math.min(100, current + amount))
}

// Trusted Session Management
export function isTrustedSession(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem('trusted-session') === 'true'
  } catch {
    return false
  }
}

export function setTrustedSession(value: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (value) {
      localStorage.setItem('trusted-session', 'true')
    } else {
      localStorage.removeItem('trusted-session')
    }
  } catch (e) {
    console.error('Failed to set trusted session:', e)
  }
}

// Device Fingerprint
export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return ''
  try {
    const stored = localStorage.getItem('absher-device-fingerprint')
    if (stored) return stored
    
    // Generate fingerprint
    const fingerprint = `${navigator.userAgent}-${navigator.language}-${screen.width}x${screen.height}`
    localStorage.setItem('absher-device-fingerprint', fingerprint)
    return fingerprint
  } catch {
    return ''
  }
}

export function isNewDevice(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const lastDevice = localStorage.getItem('absher-last-device-fingerprint')
    const currentDevice = getDeviceFingerprint()
    
    if (!lastDevice) {
      localStorage.setItem('absher-last-device-fingerprint', currentDevice)
      return false // First time, not new
    }
    
    return lastDevice !== currentDevice
  } catch {
    return false
  }
}

// DEMO_MODE flag
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || false

export function logout(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.removeItem('absher-authenticated')
    localStorage.removeItem('absher-user-role')
    localStorage.removeItem('absher-threat-level')
    localStorage.removeItem('absher-citizen-monitor')
    localStorage.removeItem('absher-risk-score')
    localStorage.removeItem('absher-typing-data')
    // Reset session state
    localStorage.removeItem('absher-verification-passed')
    localStorage.removeItem('absher-last-verification')
    localStorage.removeItem('absher-session-risk-level')
    localStorage.removeItem('absher-verification-completed')
    localStorage.removeItem('absher-verification-time')
    localStorage.removeItem('trusted-session')
    // Reset risk score to 0
    setRiskScore(0)
    // Keep device fingerprint for new device detection
  } catch (e) {
    console.error('Failed to logout:', e)
  }
}
