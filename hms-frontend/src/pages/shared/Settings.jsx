import { useState } from 'react'
import { message, Switch } from 'antd'
import { Bell, Shield, Moon, Globe, Eye, Trash2, LogOut, ChevronRight } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { cn } from '../../lib/utils.js'

export default function Settings() {
  const { logout } = useAuth()

  const [notifs, setNotifs] = useState({
    emailAppts: true,
    smsReminders: false,
    lowStock: true,
    systemUpdates: false,
  })

  const [privacy, setPrivacy] = useState({
    showProfile: true,
    shareData: false,
  })

  const [appearance, setAppearance] = useState({
    darkMode: false,
    compactMode: false,
    language: 'English',
  })

  function save() {
    message.success('Settings saved successfully')
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account preferences and notifications." />

      <div className="space-y-6 max-w-2xl">
        {/* Notifications */}
        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
              <Bell className="w-5 h-5 text-primary-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Notifications</h3>
              <p className="text-xs text-slate-400">Control how you receive alerts</p>
            </div>
          </div>
          <div className="space-y-4">
            {[
              { key: 'emailAppts',   label: 'Email appointment reminders',   sub: 'Get notified 24hrs before your appointment' },
              { key: 'smsReminders', label: 'SMS text reminders',            sub: 'Receive SMS for urgent updates' },
              { key: 'lowStock',     label: 'Low stock alerts',              sub: 'Pharmacy inventory notifications' },
              { key: 'systemUpdates',label: 'System announcements',          sub: 'Platform updates and maintenance' },
            ].map(({ key, label, sub }) => (
              <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{label}</p>
                  <p className="text-xs text-slate-400">{sub}</p>
                </div>
                <Switch
                  checked={notifs[key]}
                  onChange={v => setNotifs(p => ({ ...p, [key]: v }))}
                  className={notifs[key] ? '!bg-primary-500' : ''}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Privacy */}
        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Eye className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Privacy</h3>
              <p className="text-xs text-slate-400">Control your data and visibility</p>
            </div>
          </div>
          <div className="space-y-4">
            {[
              { key: 'showProfile', label: 'Show my profile to other staff', sub: 'Other staff can view your basic profile info' },
              { key: 'shareData',   label: 'Share analytics data',           sub: 'Help us improve MediCore with anonymous data' },
            ].map(({ key, label, sub }) => (
              <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{label}</p>
                  <p className="text-xs text-slate-400">{sub}</p>
                </div>
                <Switch
                  checked={privacy[key]}
                  onChange={v => setPrivacy(p => ({ ...p, [key]: v }))}
                  className={privacy[key] ? '!bg-primary-500' : ''}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Appearance */}
        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center">
              <Moon className="w-5 h-5 text-teal-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Appearance</h3>
              <p className="text-xs text-slate-400">Customise the look and feel</p>
            </div>
          </div>
          <div className="space-y-4">
            {[
              { key: 'darkMode',    label: 'Dark Mode',     sub: 'Use dark theme across the app' },
              { key: 'compactMode', label: 'Compact Mode',  sub: 'Reduce spacing for denser layouts' },
            ].map(({ key, label, sub }) => (
              <div key={key} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{label}</p>
                  <p className="text-xs text-slate-400">{sub}</p>
                </div>
                <Switch
                  checked={appearance[key]}
                  onChange={v => setAppearance(p => ({ ...p, [key]: v }))}
                  className={appearance[key] ? '!bg-primary-500' : ''}
                />
              </div>
            ))}
            <div className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm font-medium text-slate-800">Language</p>
                <p className="text-xs text-slate-400">Select your preferred language</p>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600 font-medium cursor-pointer hover:text-primary-500">
                <Globe className="w-4 h-4" />
                {appearance.language}
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Shield className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Security</h3>
              <p className="text-xs text-slate-400">Manage your password and session</p>
            </div>
          </div>
          <div className="space-y-2">
            <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors text-left">
              <span className="text-sm font-medium text-slate-700">Change Password</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors text-left">
              <span className="text-sm font-medium text-slate-700">Active Sessions</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Save + Danger zone */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={save} className="btn-primary flex-1 justify-center">
            Save Settings
          </button>
        </div>

        {/* Danger zone */}
        <div className="card border-red-100 bg-red-50">
          <h3 className="font-bold text-red-800 mb-1 flex items-center gap-2">
            <Trash2 className="w-4 h-4" /> Danger Zone
          </h3>
          <p className="text-xs text-red-600 mb-4">These actions are permanent and cannot be undone.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={logout}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-red-200 text-red-600 font-medium text-sm hover:bg-red-100 transition-all">
              <LogOut className="w-4 h-4" /> Sign Out of All Sessions
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
