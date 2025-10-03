import { Calendar } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-white/50 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg shadow-md">
              <Calendar className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Premium Appointments</p>
              <p className="text-xs text-gray-500">Your scheduling solution</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-gray-600">
            <a href="#" className="hover:text-orange-600 transition-colors font-medium">About</a>
            <a href="#" className="hover:text-orange-600 transition-colors font-medium">Privacy</a>
            <a href="#" className="hover:text-orange-600 transition-colors font-medium">Terms</a>
            <a href="#" className="hover:text-orange-600 transition-colors font-medium">Contact</a>
          </div>

          <p className="text-xs text-gray-500">© 2025 Premium Appointments. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
