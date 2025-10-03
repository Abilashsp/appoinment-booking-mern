import { memo, useContext } from 'react'
import { Link } from 'react-router-dom'
import AuthContext from '../contexts/AuthContext'
import { Calendar, LogOut, LayoutDashboard, Plus, Sparkles } from 'lucide-react'

const Header: React.FC = () => {
  const { user, logout, setUser } = useContext(AuthContext)

  const getUserInitials = (name?: string, email?: string) => {
    if (name) {
      return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    }
    return email?.slice(0, 2).toUpperCase() || 'U'
  }

  return (
    <header className="border-b-2 border-white/50 bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl blur-md opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">Premium Appointments</span>
              <span className="text-xs text-gray-500 font-medium hidden sm:block">Schedule with ease</span>
            </div>
          </Link>

          <nav className="flex items-center gap-3">
            {user ? (
              <>
                <Link to="/dashboard" className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gradient-to-r hover:from-white hover:to-orange-50 hover:text-orange-600 transition-all duration-300 border-2 border-transparent hover:border-orange-100">
                  <LayoutDashboard className="h-4 w-4 text-orange-600" />
                  Dashboard
                </Link>

                {user.role === 'customer' && (
                  <Link to="/appointments/new" className="hidden md:flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105">
                    <Plus className="h-4 w-4" />
                    New Appointment
                  </Link>
                )}

                <div className="flex items-center gap-3 pl-3 ml-3 border-l-2 border-gray-200">
                  <div className="hidden md:flex flex-col items-end">
                    <span className="text-sm font-bold text-gray-900">{user.name || user.email}</span>
                    <span className="text-xs font-semibold text-gray-500 capitalize flex items-center gap-1"><Sparkles className="h-3 w-3 text-orange-500" />{user.role}</span>
                  </div>

                  <div className="relative group cursor-pointer">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full blur-sm opacity-50 group-hover:opacity-75 transition-opacity" />
                    <div className="relative flex items-center justify-center h-11 w-11 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white text-sm font-bold shadow-lg ring-2 ring-white group-hover:scale-110 transition-transform">{getUserInitials(user.name, user.email)}</div>
                  </div>

                  <button onClick={() => { logout(); setUser(null) }} className="p-2.5 rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-300 border-2 border-transparent hover:border-red-200 group" title="Logout">
                    <LogOut className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-all duration-300 border-2 border-transparent hover:border-gray-200">Login</Link>
                <Link to="/register" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 text-white text-sm font-semibold hover:from-orange-600 hover:to-orange-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">Get Started</Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default memo(Header)
