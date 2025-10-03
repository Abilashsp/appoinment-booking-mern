import React, { useEffect, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import axios from 'axios'
import { authHeader } from '../services/auth'

export default function CalendarPage({ user }: { user: any }) {
  const [events, setEvents] = useState<any[]>([])
  const [businesses, setBusinesses] = useState<any[]>([])
  const [selectedBusiness, setSelectedBusiness] = useState<string | null>(null)
  const [loadingBusinesses, setLoadingBusinesses] = useState(false)
  const [businessError, setBusinessError] = useState<string | null>(null)

  // create UI state
  const [creating, setCreating] = useState(false)
  const [startInput, setStartInput] = useState('')
  const [endInput, setEndInput] = useState('')
  const [notesInput, setNotesInput] = useState('')

  // event action panel
  const [actionAppt, setActionAppt] = useState<any | null>(null)

  useEffect(() => { fetchBusinesses() }, [])
  useEffect(() => { fetchEvents() }, [user])

  async function fetchBusinesses() {
    setLoadingBusinesses(true)
    setBusinessError(null)
    try {
      const res = await axios.get('/api/appointments/businesses/list')
      setBusinesses(res.data || [])
    } catch (err: any) {
      console.error('Failed to fetch businesses', err)
      setBusinesses([])
      setBusinessError(err?.response?.data?.message || err.message || 'Failed to fetch')
    } finally { setLoadingBusinesses(false) }
  }

  async function fetchEvents() {
    try {
      const hdr = authHeader()
      if (!user) return setEvents([])
      if (user.role === 'business') {
        const res = await axios.get('/api/appointments', { headers: hdr })
        setEvents(res.data.map((a: any) => ({ id: a._id, title: a.customer.name || a.customer.email, start: a.start, end: a.end, extendedProps: a })))
      } else {
        const res = await axios.get('/api/appointments/my', { headers: hdr })
        setEvents(res.data.map((a: any) => ({ id: a._id, title: a.business?.name || 'Booking', start: a.start, end: a.end, extendedProps: a })))
      }
    } catch (err) { console.error(err) }
  }

  function handleDateSelect(selectInfo: any) {
    if (!user || user.role !== 'customer') return
    // prefill create form
    const s = new Date(selectInfo.start)
    const e = new Date(selectInfo.end)
    // convert to local datetime-local value
    const toLocal = (d: Date) => d.toISOString().slice(0, 16)
    setStartInput(toLocal(s))
    setEndInput(toLocal(e))
    setCreating(true)
  }

  async function submitCreate(e?: React.FormEvent) {
    e?.preventDefault()
    if (!user) return
    const businessId = selectedBusiness || (businesses[0] && businesses[0].id)
    if (!businessId) { setBusinessError('No business selected'); return }
    try {
      const payload = { businessId, start: new Date(startInput).toISOString(), end: new Date(endInput).toISOString(), notes: notesInput }
      await axios.post('/api/appointments', payload, { headers: authHeader() })
      setCreating(false)
      setStartInput('')
      setEndInput('')
      setNotesInput('')
      fetchEvents()
    } catch (err: any) {
      setBusinessError(err?.response?.data?.message || err.message)
    }
  }

  function handleEventClick(clickInfo: any) {
    const appt = clickInfo.event.extendedProps.extendedProps || clickInfo.event.extendedProps
    if (!appt) return
    setActionAppt(appt)
  }

  async function setStatus(status: string) {
    if (!actionAppt) return
    try {
      await axios.patch(`/api/appointments/${actionAppt._id}/status`, { status }, { headers: authHeader() })
      setActionAppt(null)
      fetchEvents()
    } catch (err: any) { setBusinessError(err?.response?.data?.message || err.message) }
  }

  async function cancelAppointment() {
    if (!actionAppt) return
    try {
      await axios.delete(`/api/appointments/${actionAppt._id}`, { headers: authHeader() })
      setActionAppt(null)
      fetchEvents()
    } catch (err: any) { setBusinessError(err?.response?.data?.message || err.message) }
  }

  return (
    <div className="app-container">
      <div className="mb-4 flex items-center gap-4">
        <label className="w-36 text-gray-700">Choose business</label>
        {loadingBusinesses ? (
          <div className="text-sm text-gray-500">Loading businesses...</div>
        ) : (
          <select className="border rounded p-2" value={selectedBusiness || ''} onChange={(e) => setSelectedBusiness(e.target.value)}>
            <option value="">-- pick --</option>
            {businesses.map(b => <option value={b.id} key={b.id}>{b.name || b.email}</option>)}
          </select>
        )}
        <button className="ml-4 px-3 py-2 border rounded" onClick={() => { fetchBusinesses(); fetchEvents(); }}>Refresh</button>
        <div className="ml-auto text-sm text-gray-500">{businesses.length} business(es) loaded</div>
      </div>

      {businessError && <div className="mb-4 text-red-600">{businessError}</div>}

      {creating && (
        <div className="card mb-4">
          <h3 className="text-lg font-medium mb-2">Create appointment</h3>
          <form className="grid grid-cols-2 gap-3" onSubmit={submitCreate as any}>
            <div>
              <label className="block text-sm text-gray-600">Business</label>
              <select className="mt-1 block w-full border rounded p-2" value={selectedBusiness || ''} onChange={(e) => setSelectedBusiness(e.target.value)}>
                <option value="">-- pick --</option>
                {businesses.map(b => <option value={b.id} key={b.id}>{b.name || b.email}</option>)}
              </select>
            </div>
            <div />
            <div>
              <label className="block text-sm text-gray-600">Start</label>
              <input className="mt-1 block w-full border rounded p-2" type="datetime-local" value={startInput} onChange={(e) => setStartInput(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-gray-600">End</label>
              <input className="mt-1 block w-full border rounded p-2" type="datetime-local" value={endInput} onChange={(e) => setEndInput(e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm text-gray-600">Notes</label>
              <input className="mt-1 block w-full border rounded p-2" value={notesInput} onChange={(e) => setNotesInput(e.target.value)} />
            </div>
            <div className="col-span-2 flex gap-2">
              <button className="px-4 py-2 bg-green-600 text-white rounded" type="submit">Create</button>
              <button className="px-4 py-2 border rounded" type="button" onClick={() => setCreating(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <h2 className="text-2xl mb-3">Calendar</h2>
      <div className="fc card">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridWeek"
          selectable={true}
          select={handleDateSelect}
          events={events}
          eventClick={handleEventClick}
          height={600}
        />
      </div>

      <div className="card mt-4">
        <h3 className="text-lg font-medium mb-2">Raw businesses JSON (debug)</h3>
        <pre className="whitespace-pre-wrap">{JSON.stringify(businesses, null, 2)}</pre>
      </div>

      {actionAppt && (
        <div className="fixed bottom-6 right-6 w-96 bg-white rounded-lg shadow p-4">
          <h4 className="font-semibold">Appointment</h4>
          <div className="text-sm text-gray-600">With: {actionAppt.customer?.name || actionAppt.customer?.email || actionAppt.business?.name}</div>
          <div className="text-sm">Start: {new Date(actionAppt.start).toLocaleString()}</div>
          <div className="text-sm">Status: <span className="font-medium">{actionAppt.status}</span></div>
          <div className="mt-3 flex gap-2">
            {user?.role === 'business' ? (
              <>
                <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={() => setStatus('confirmed')}>Confirm</button>
                <button className="px-3 py-1 bg-yellow-500 text-white rounded" onClick={() => setStatus('paid')}>Mark Paid</button>
                <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => setStatus('cancelled')}>Cancel</button>
              </>
            ) : (
              <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={cancelAppointment}>Cancel appointment</button>
            )}
            <button className="px-3 py-1 border rounded ml-auto" onClick={() => setActionAppt(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
