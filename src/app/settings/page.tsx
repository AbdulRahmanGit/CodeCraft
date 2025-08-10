"use client"

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { useAuth } from '@/lib/hooks'

export default function SettingsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const [domain, setDomain] = useState<'qea' | 'fullstack'>('qea')
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [rating, setRating] = useState<number>(5)
  const [toggleNotice, setToggleNotice] = useState<string>('')

  const disabled = !enabled || loading
  const MAX_TOGGLES_PER_DAY = 3

  // Rate-limit tracking in localStorage per user/day
  function getToggleUsageKey() {
    const email = user?.email || 'anon'
    const today = new Date().toISOString().slice(0, 10)
    return `digest_toggle_usage_${email}_${today}`
  }

  function getToggleUsage(): number {
    try {
      const v = localStorage.getItem(getToggleUsageKey())
      return v ? parseInt(v, 10) || 0 : 0
    } catch {
      return 0
    }
  }

  function incrementToggleUsage() {
    try {
      const current = getToggleUsage()
      localStorage.setItem(getToggleUsageKey(), String(current + 1))
    } catch {}
  }

  const handleToggleChange = (next: boolean) => {
    const current = getToggleUsage()
    if (current >= MAX_TOGGLES_PER_DAY) {
      setToggleNotice(
        `Change limit reached. You can modify this setting again tomorrow. (Max ${MAX_TOGGLES_PER_DAY}/day)`
      )
      // Briefly show notice
      setTimeout(() => setToggleNotice(''), 5000)
      return
    }
    incrementToggleUsage()
    setEnabled(next)
    setToggleNotice(
      `You have ${MAX_TOGGLES_PER_DAY - (current + 1)} changes left today for this setting.`
    )
    setTimeout(() => setToggleNotice(''), 4000)
  }

  const savePreferences = async () => {
    if (!user) return
    setLoading(true)
    try {
      const res = await fetch('/api/email-preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          email: user.email,
          name: user.name || user.email.split('@')[0],
          domain,
          rating, // backend maps rating→difficulty
          email_frequency: frequency,
          is_active: enabled
        })
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to save')
      alert('Preferences saved')
    } catch (e: any) {
      alert(e.message || 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="text-white">Email Digest Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-gray-300">Enable Daily Digest</Label>
                <p className="text-xs text-gray-400 mt-1">
                  You can change this up to {MAX_TOGGLES_PER_DAY} times per day to prevent accidental toggles.
                </p>
              </div>
              <Switch checked={enabled} onCheckedChange={handleToggleChange} />
            </div>
            {toggleNotice && (
              <div className="text-xs text-yellow-300 bg-yellow-900/30 border border-yellow-700 rounded p-2">
                {toggleNotice}
              </div>
            )}

            <fieldset disabled={!enabled} className={`${!enabled ? 'opacity-50 pointer-events-none' : ''}`}>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label className="text-gray-300">Domain</Label>
                  <select
                    className="mt-2 w-full bg-gray-800 text-white border border-gray-700 rounded p-2"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value as any)}
                  >
                    <option value="qea">QEA</option>
                    <option value="fullstack">Full Stack</option>
                  </select>
                </div>
                <div>
                  <Label className="text-gray-300">Frequency</Label>
                  <select
                    className="mt-2 w-full bg-gray-800 text-white border border-gray-700 rounded p-2"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value as any)}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-300">Rate yourself</Label>
                    <span className="text-sm text-blue-300 font-medium">{rating.toFixed(1)} / 10</span>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1 text-xs text-gray-400">
                      <span>Beginner</span>
                      <span>Intermediate</span>
                      <span>Advanced</span>
                    </div>
                    <Slider value={rating} onValueChange={setRating} min={1} max={10} step={0.5} />
                  </div>
                </div>
              </div>
            </fieldset>

            <Button onClick={savePreferences} disabled={disabled} className="bg-blue-600 hover:bg-blue-700">
              {loading ? 'Saving...' : 'Save Preferences'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 