import { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import axios from "axios";
import { authHeader } from "../services/auth";
import { Link } from 'react-router-dom'

export default function CustomerDashboard({ user }: { user: any }) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  async function fetchAppointments() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/api/appointments/my", {
        headers: authHeader(),
      });
      setAppointments(res.data || []);
    } catch (err: unknown) {
      function extractMessage(e: unknown) {
        if (!e || typeof e !== 'object') return String(e)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyE = e as any
        return anyE?.response?.data?.message || anyE?.message || String(e)
      }
      setError(extractMessage(err))
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAppointments();
    // intentionally only run on user changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function cancelAppt(id: string) {
    try {
      await axios.delete(`/api/appointments/${id}`, { headers: authHeader() });
      fetchAppointments();
      setConfirming(null);
    } catch (err: any) {
      setError(err?.response?.data?.message || err.message);
    }
  }

  return (
  <div className="min-h-screen bg-gradient-to-br from-white via-white to-orange-50">
      <style>{`
        /* Custom Calendar Styles */
        .react-calendar {
          border: none !important;
          border-radius: 16px !important;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
          padding: 20px !important;
          box-shadow: 0 10px 40px rgba(102, 126, 234, 0.3) !important;
          width: 100% !important;
        }
        
        .react-calendar__navigation {
          margin-bottom: 16px !important;
        }
        
        .react-calendar__navigation button {
          color: white !important;
          font-size: 16px !important;
          font-weight: 600 !important;
          background: rgba(255, 255, 255, 0.1) !important;
          border-radius: 10px !important;
          margin: 0 4px !important;
          transition: all 0.3s ease !important;
        }
        
        .react-calendar__navigation button:hover {
          background: rgba(255, 255, 255, 0.2) !important;
          transform: translateY(-2px) !important;
        }
        
        .react-calendar__month-view__weekdays {
          color: rgba(255, 255, 255, 0.9) !important;
          font-weight: 600 !important;
          font-size: 14px !important;
          text-transform: uppercase !important;
          border-bottom: 2px solid rgba(255, 255, 255, 0.2) !important;
          padding-bottom: 12px !important;
          margin-bottom: 8px !important;
        }
        
        .react-calendar__month-view__weekdays__weekday {
          padding: 8px !important;
        }
        
        .react-calendar__tile {
          color: white !important;
          border-radius: 12px !important;
          padding: 16px 8px !important;
          font-weight: 500 !important;
          background: transparent !important;
          transition: all 0.3s ease !important;
          position: relative !important;
        }
        
        .react-calendar__tile:hover {
          background: rgba(255, 255, 255, 0.15) !important;
          transform: scale(1.05) !important;
        }
        
        .react-calendar__tile--active {
          background: rgba(255, 255, 255, 0.3) !important;
          box-shadow: 0 4px 15px rgba(255, 255, 255, 0.3) !important;
          font-weight: 700 !important;
        }
        
        .react-calendar__tile--now {
          background: rgba(255, 223, 0, 0.2) !important;
          border: 2px solid rgba(255, 223, 0, 0.5) !important;
        }
        
        .react-calendar__month-view__days__day--neighboringMonth {
          color: rgba(255, 255, 255, 0.3) !important;
        }
        
        .react-calendar__tile:disabled {
          color: rgba(255, 255, 255, 0.3) !important;
        }
      `}</style>

      <div className="max-w-5xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Your Appointments
            </h1>
            <p className="text-gray-600">Manage your schedule with ease</p>
          </div>
          <div className="ml-4">
            <Link to="/appointments/new" className="px-4 py-2 rounded-xl bg-gradient-to-r from-green-500 to-teal-500 text-white font-semibold shadow hover:scale-105 transition">+ Make appointment</Link>
          </div>
            <button
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            onClick={() => fetchAppointments()}
          >
            🔄 Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 px-6 py-4 bg-red-50 border border-red-200 text-red-700 rounded-xl shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xl">⚠️</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Calendar - Full Width */}
        <div className="mb-8">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              📅 Calendar View
            </h2>
            <Calendar
              onChange={(value) => setSelectedDate(value as Date)}
              value={selectedDate}
              tileContent={({ date, view }) =>
                view === "month" &&
                appointments.some(
                  (a) => new Date(a.start).toDateString() === date.toDateString()
                ) ? (
                  <div className="flex justify-center mt-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-400 shadow-lg"></span>
                  </div>
                ) : null
              }
            />
            <div className="mt-6 p-4 bg-gradient-to-r from-white to-orange-50 rounded-xl">
              <p className="text-sm text-gray-700 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                Days with appointments
              </p>
            </div>
          </div>
        </div>

        {/* Appointments List - Full Width */}
        <div>
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              📋 Upcoming Appointments
            </h2>

            {loading ? (
              <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📅</div>
                <p className="text-gray-500 text-lg">No appointments found.</p>
                <p className="text-gray-400 text-sm mt-2">Your schedule is clear!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((a) => {
                  const startDate = new Date(a.start);
                  const endDate = new Date(a.end);

                  const dateOptions: Intl.DateTimeFormatOptions = {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  };
                  const timeOptions: Intl.DateTimeFormatOptions = {
                    hour: "numeric",
                    minute: "2-digit",
                  };

                  const dateLabel = startDate.toLocaleDateString(undefined, dateOptions);
                  const timeLabel =
                    startDate.toLocaleTimeString(undefined, timeOptions) +
                    " – " +
                    endDate.toLocaleTimeString(undefined, timeOptions);

                  return (
                    <div
                      key={a._id}
                      className="p-5 rounded-xl border-2 border-gray-100 bg-gradient-to-br from-white to-gray-50 hover:border-blue-300 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02]"
                    >
                      <div className="flex justify-between items-start">
                        {/* Left Section */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                              {( (a.business?.name || a.business?.email || '').charAt(0) ).toUpperCase()}
                            </div>
                            <span className="text-lg font-bold text-gray-900">
                              {a.business?.name || a.business?.email}
                            </span>
                          </div>

                          <div className="space-y-2 ml-12">
                            <div className="flex items-center gap-2 text-sm text-gray-700">
                              <span className="text-base">📅</span>
                              <span className="font-medium">{dateLabel}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-700">
                              <span className="text-base">⏰</span>
                              <span className="font-medium">{timeLabel}</span>
                            </div>
                          </div>

                          <div className="mt-4 ml-12">
                            <span
                              className={`text-xs px-3 py-1.5 rounded-full font-semibold inline-flex items-center gap-1 ${
                                a.status === "confirmed"
                                  ? "bg-green-100 text-green-700 border border-green-200"
                                  : a.status === "pending"
                                  ? "bg-yellow-100 text-yellow-700 border border-yellow-200"
                                  : "bg-red-100 text-red-700 border border-red-200"
                              }`}
                            >
                              {a.status === "confirmed" && "✓"}
                              {a.status === "pending" && "⏳"}
                              {a.status === "cancelled" && "✕"}
                              <span className="uppercase tracking-wide">{a.status}</span>
                            </span>
                          </div>
                        </div>

                        {/* Right Section */}
                        <div>
                          {confirming === a._id ? (
                            <div className="flex flex-col gap-2">
                              <p className="text-xs text-gray-600 mb-1">Cancel this?</p>
                              <button
                                className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-all shadow-md hover:shadow-lg"
                                onClick={() => cancelAppt(a._id)}
                              >
                                Yes, Cancel
                              </button>
                              <button
                                className="px-4 py-2 border-2 border-gray-300 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-all"
                                onClick={() => setConfirming(null)}
                              >
                                No, Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              className="px-4 py-2 bg-red-50 text-red-600 text-sm font-semibold rounded-lg border-2 border-red-200 hover:bg-red-100 hover:border-red-300 transition-all transform hover:scale-105"
                              onClick={() => setConfirming(a._id)}
                            >
                              ✕ Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}