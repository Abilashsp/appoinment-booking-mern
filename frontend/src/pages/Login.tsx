"use client"

import type React from "react"
import { useContext, useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { login } from "../services/auth"
import AuthContext from "../contexts/AuthContext"

export default function Login() {
  const { user, setUser } = useContext(AuthContext)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const nav = useNavigate()

  useEffect(() => {
    if (user) nav("/dashboard")
  }, [user, nav])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const res = await login(email, password)
      setUser(res.user)
      nav("/dashboard")
    } catch (err: unknown) {
      function extractMessage(e: unknown) {
        if (!e || typeof e !== "object") return String(e)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const anyE = e as any
        return anyE?.response?.data?.message || anyE?.message || String(e)
      }
      setError(extractMessage(err))
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F1ED] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-8 md:p-10">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="font-serif text-4xl md:text-5xl text-[#1A1A1A] mb-3 text-balance">Welcome back</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">Sign in to continue to your account</p>
          </div>

          {/* Form */}
          <form className="space-y-6" onSubmit={submit}>
            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Email address</label>
              <input
                className="w-full px-4 py-3 bg-[#FAFAF9] border border-neutral-300 rounded-lg text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#1A1A1A] focus:border-transparent transition-all"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1A1A1A] mb-2">Password</label>
              <input
                className="w-full px-4 py-3 bg-[#FAFAF9] border border-neutral-300 rounded-lg text-[#1A1A1A] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#1A1A1A] focus:border-transparent transition-all"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">{error}</div>
            )}

            <button
              className="w-full bg-[#1A1A1A] text-white py-3.5 rounded-lg font-medium hover:bg-[#2A2A2A] active:scale-[0.98] transition-all shadow-sm"
              type="submit"
            >
              Sign in
            </button>

            <div className="text-center">
              <a
                className="text-sm text-[#C67B5C] hover:text-[#A86548] transition-colors inline-flex items-center gap-1 group"
                href="#"
              >
                Forgot your password?
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </a>
            </div>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-neutral-200 text-center">
            <p className="text-sm text-neutral-600">
              {"Don't have an account? "}
              <a href="#" className="text-[#1A1A1A] font-medium hover:underline">
                Sign up
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
