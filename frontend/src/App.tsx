"use client"

import { Suspense, useContext, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import AuthContext from './contexts/AuthContext'
import Header from './components/Header'
import Footer from './components/Footer'
import ErrorBoundary from './components/ErrorBoundary'

const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'))
const BusinessDashboard = lazy(() => import('./pages/BusinessDashboard'))
const CreateAppointment = lazy(() => import('./pages/CreateAppointment'))

function App() {
  const { user } = useContext(AuthContext)

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-white via-white to-orange-50 flex flex-col">
        <Header />
        <main className="flex-1">
          <ErrorBoundary>
            <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={user ? (user.role === 'business' ? <BusinessDashboard user={user} /> : <CustomerDashboard user={user} />) : <Navigate to="/login" replace />} />
                <Route path="/appointments/new" element={<CreateAppointment />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App