import { useEffect, useState } from 'react'
import axios from 'axios'
import { authHeader } from '../services/auth'

export default function BusinessDashboard({ user }: { user: any }) {
  const [appointments, setAppointments] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => { fetchAppointments() }, [user])

  async function fetchAppointments() {
    if (!user) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get('/api/appointments', { headers: authHeader() })
      setAppointments(res.data || [])
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message)
    } finally { setLoading(false) }
  }

  async function setStatus(id: string, status: string) {
    try {
      await axios.patch(`/api/appointments/${id}/status`, { status }, { headers: authHeader() })
      fetchAppointments()
    } catch (err: any) { setError(err?.response?.data?.message || err.message) }
  }

  const filteredAppointments = filter === 'all' 
    ? appointments 
    : appointments.filter(a => a.status === filter)

  const stats = {
    total: appointments.length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    pending: appointments.filter(a => a.status === 'pending').length,
    paid: appointments.filter(a => a.status === 'paid').length,
  }

  return (
  <div className="min-h-screen bg-gradient-to-br from-white via-white to-orange-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <span className="text-4xl">💼</span>
              Business Dashboard
            </h1>
            <p className="text-gray-600">Manage your appointments and bookings</p>
          </div>
            <button 
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2"
            onClick={() => fetchAppointments()}
          >
            <span className="text-lg">🔄</span>
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 px-6 py-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-xl shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-2xl shadow-lg">
                📊
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Confirmed</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.confirmed}</p>
              </div>
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-2xl shadow-lg">
                ✅
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Pending</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending}</p>
              </div>
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-300 to-orange-500 flex items-center justify-center text-2xl shadow-lg">
                ⏳
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Paid</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.paid}</p>
              </div>
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-2xl shadow-lg">
                💰
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-2 mb-6 border-2 border-gray-100 flex gap-2 flex-wrap">
          {[
            { value: 'all', label: 'All', icon: '📋' },
            { value: 'pending', label: 'Pending', icon: '⏳' },
            { value: 'confirmed', label: 'Confirmed', icon: '✅' },
            { value: 'paid', label: 'Paid', icon: '💰' },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2 ${
                filter === tab.value
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg transform scale-105'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border-2 border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            📅 Appointments
          </h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-violet-600 border-t-transparent"></div>
            </div>
          ) : filteredAppointments.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-500 text-lg">No appointments found.</p>
              <p className="text-gray-400 text-sm mt-2">
                {filter === 'all' ? 'You have no bookings yet.' : `No ${filter} appointments.`}
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredAppointments.map((a: any) => {
                const startDate = new Date(a.start)
                const endDate = new Date(a.end)
                
                const dateOptions: Intl.DateTimeFormatOptions = {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                }
                const timeOptions: Intl.DateTimeFormatOptions = {
                  hour: 'numeric',
                  minute: '2-digit',
                }

                const dateLabel = startDate.toLocaleDateString(undefined, dateOptions)
                const timeLabel =
                  startDate.toLocaleTimeString(undefined, timeOptions) +
                  ' – ' +
                  endDate.toLocaleTimeString(undefined, timeOptions)

                return (
                  <li 
                    key={a._id} 
                    className="p-6 rounded-xl border-2 border-gray-100 bg-gradient-to-br from-white to-gray-50 hover:border-violet-300 hover:shadow-lg transition-all duration-300"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      {/* Customer Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                            {(a.customer?.name || a.customer?.email).charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-lg font-bold text-gray-900">
                              {a.customer?.name || a.customer?.email}
                            </div>
                            <div className="text-sm text-gray-500">{a.customer?.email}</div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-4 ml-15">
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="text-lg">📅</span>
                            <span className="font-medium">{dateLabel}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-700">
                            <span className="text-lg">⏰</span>
                            <span className="font-medium">{timeLabel}</span>
                          </div>
                        </div>

                        <div className="mt-3 ml-15">
                          <span
                            className={`text-xs px-3 py-1.5 rounded-full font-semibold inline-flex items-center gap-1 ${
                              a.status === 'confirmed'
                                ? 'bg-green-100 text-green-700 border-2 border-green-200'
                                : a.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-200'
                                : a.status === 'paid'
                                ? 'bg-purple-100 text-purple-700 border-2 border-purple-200'
                                : 'bg-red-100 text-red-700 border-2 border-red-200'
                            }`}
                          >
                            {a.status === 'confirmed' && '✅'}
                            {a.status === 'pending' && '⏳'}
                            {a.status === 'paid' && '💰'}
                            {a.status === 'cancelled' && '❌'}
                            <span className="uppercase tracking-wide">{a.status}</span>
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-wrap gap-2 lg:flex-col">
                        <button 
                          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 flex items-center gap-2"
                          onClick={() => setStatus(a._id, 'confirmed')}
                        >
                          <span>✅</span>
                          Confirm
                        </button>
                        <button 
                          className="px-4 py-2 bg-gradient-to-r from-orange-400 to-orange-500 text-white rounded-lg font-semibold hover:from-orange-500 hover:to-orange-600 transition-all shadow-md hover:shadow-lg transform hover:scale-105 flex items-center gap-2"
                          onClick={() => setStatus(a._id, 'paid')}
                        >
                          <span>💰</span>
                          Mark Paid
                        </button>
                        <button 
                          className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:from-red-600 hover:to-red-700 transition-all shadow-md hover:shadow-lg transform hover:scale-105 flex items-center gap-2"
                          onClick={() => setStatus(a._id, 'cancelled')}
                        >
                          <span>❌</span>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  )
}