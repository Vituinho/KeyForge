"use client"

import { safeReturnPath } from "@/lib/auth/safeReturnPath"
import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import {
  Flame,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Gamepad2,
  ChevronLeft,
  Check,
  X,
} from "lucide-react"
import { useI18n } from "@/lib/i18n/i18nContext"
import { usePlayer } from "@/hooks/usePlayer"
import { useAuth } from "@/lib/auth/authContext"
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher"

export default function RegisterPage() {
  const router = useRouter()
  const { t } = useI18n()
  const { updatePlayer } = usePlayer()
  const { register } = useAuth()

  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  const hasMinLength = password.length >= 8
  const hasLetter = /[a-zA-Z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const passwordsMatch = password.length > 0 && password === confirmPassword

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setStatusNotice(null)

    const trimmedUser = username.trim()
    if (trimmedUser.length < 3) {
      setErrorMsg(t("auth.usernameTooShort"))
      return
    }

    const USERNAME_REGEX = /^[a-zA-Z0-9_-]{3,20}$/
    if (!USERNAME_REGEX.test(trimmedUser)) {
      setErrorMsg(t("auth.usernameInvalidFormat"))
      return
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      setErrorMsg(t("auth.emailInvalid"))
      return
    }

    if (!hasMinLength) {
      setErrorMsg(t("auth.passwordTooShort"))
      return
    }

    if (password !== confirmPassword) {
      setErrorMsg(t("auth.passwordsMismatch"))
      return
    }

    setIsSubmitting(true)

    try {
      await register({
        username: trimmedUser,
        email: trimmedEmail,
        password,
      })

      // Update player profile with the chosen shinobi name
      updatePlayer((prev) => ({
        ...prev,
        username: trimmedUser,
      }))

      setStatusNotice(t("auth.registrationSuccess"))
      router.push(safeReturnPath(new URLSearchParams(window.location.search).get("returnUrl")))
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "TOO_MANY_ATTEMPTS") {
        setErrorMsg(t("release.tooManyAttempts"))
        return
      }
      if (err instanceof Error && (err.message === "AUTH_UNAVAILABLE" || err.message === "EMAIL_CONFIRMATION_REQUIRED")) {
        setErrorMsg(t(err.message === "AUTH_UNAVAILABLE" ? "release.authUnavailable" : "release.confirmEmail"))
        return
      }
      if (err instanceof Error) {
        if (err.message === "USERNAME_TAKEN") {
          setErrorMsg(t("auth.usernameTaken"))
          return
        }
        if (err.message === "EMAIL_EXISTS") {
          setErrorMsg(t("auth.emailAlreadyRegistered"))
          return
        }
        if (err.message === "INVALID_USERNAME_FORMAT") {
          setErrorMsg(t("auth.usernameInvalidFormat"))
          return
        }
      }
      setErrorMsg(t("auth.registrationError"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white flex flex-col justify-between relative overflow-hidden selection:bg-orange-500/30 selection:text-orange-200">
      {/* Anime glowing ambient lights */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-purple-600/15 via-orange-500/10 to-transparent blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-amber-600/10 blur-[130px] pointer-events-none" />

      {/* Top Header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 group transition-transform active:scale-95"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.4)] group-hover:shadow-[0_0_25px_rgba(249,115,22,0.6)] transition-all">
            <Flame className="w-5 h-5 text-black" />
          </div>
          <span className="font-black text-xl tracking-wider text-white">
            KEY<span className="text-orange-500">FORGE</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-white transition-colors bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 font-bold"
          >
            <ChevronLeft size={14} />
            <span>{t("auth.home")}</span>
          </Link>
        </div>
      </header>

      {/* Main Register Container */}
      <main className="relative z-10 w-full max-w-md mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="p-6 sm:p-8 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] space-y-6"
        >
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-orange-500/10 text-orange-400 border border-orange-500/20 font-mono">
              <ShieldCheck size={13} />
              <span>{t("auth.ninjaInitiation")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {t("auth.registerTitle")}
            </h1>
            <p className="text-xs text-white/50 leading-relaxed max-w-xs mx-auto">
              {t("auth.registerSub")}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} aria-busy={isSubmitting} className="space-y-4">
            {/* Error Message */}
            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold text-center">
                {errorMsg}
              </div>
            )}

            {/* Status Notice */}
            {statusNotice && (
              <div role="status" className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold text-center">
                {statusNotice}
              </div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label htmlFor="register-username" className="text-xs font-bold text-white/70 block">
                {t("auth.usernameLabel")}
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  id="register-username"
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Minato_Namikaze"
                  maxLength={20}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-base sm:text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-1.5">
              <label htmlFor="register-email" className="text-xs font-bold text-white/70 block">
                {t("auth.emailLabel")}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="email"
                  id="register-email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="shinobi@keyforge.dev"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-base sm:text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="register-password" className="text-xs font-bold text-white/70 block">
                {t("auth.passwordLabel")}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type={showPassword ? "text" : "password"}
                  id="register-password"
                  name="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/5 border border-white/10 text-base sm:text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password Input */}
            <div className="space-y-1.5">
              <label htmlFor="register-confirmPassword" className="text-xs font-bold text-white/70 block">
                {t("auth.confirmPasswordLabel")}
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="register-confirmPassword"
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/5 border border-white/10 text-base sm:text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors"
                  aria-label={showConfirmPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Requirements Indicator */}
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 space-y-1 text-[11px] font-mono">
              <div className="flex items-center gap-1.5">
                {hasMinLength ? (
                  <Check size={12} className="text-emerald-400" />
                ) : (
                  <X size={12} className="text-white/30" />
                )}
                <span className={hasMinLength ? "text-emerald-400" : "text-white/40"}>
                  {t("auth.min8Chars")}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {hasLetter && hasNumber ? (
                  <Check size={12} className="text-emerald-400" />
                ) : (
                  <X size={12} className="text-white/30" />
                )}
                <span className={hasLetter && hasNumber ? "text-emerald-400" : "text-white/40"}>
                  {t("auth.lettersAndNumbers")}
                </span>
              </div>
              {confirmPassword.length > 0 && (
                <div className="flex items-center gap-1.5">
                  {passwordsMatch ? (
                    <Check size={12} className="text-emerald-400" />
                  ) : (
                    <X size={12} className="text-red-400" />
                  )}
                  <span className={passwordsMatch ? "text-emerald-400" : "text-red-400"}>
                    {passwordsMatch
                      ? t("auth.passwordsMatch")
                      : t("auth.passwordsMismatch")}
                  </span>
                </div>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black font-black text-sm transition-all shadow-[0_0_20px_rgba(249,115,22,0.4)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <span>{isSubmitting ? "..." : t("auth.registerBtn")}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-white/10" />
            <span className="absolute bg-neutral-950 px-3 text-[11px] uppercase font-mono text-white/40">
              {t("auth.or")}
            </span>
          </div>

          {/* Play as Guest Option */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
            <p className="text-xs text-white/50 text-center">
              {t("auth.guestNotice")}
            </p>
            <Link
              href="/game"
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <Gamepad2 size={16} className="text-orange-400" />
              <span>{t("auth.playAsGuest")}</span>
            </Link>
          </div>

          {/* Link to Login */}
          <p className="text-center text-xs text-white/50">
            {t("auth.haveAccount")}{" "}
            <Link
              href="/login"
              className="text-orange-400 hover:text-orange-300 font-bold transition-colors underline underline-offset-4"
            >
              {t("auth.loginBtn")}
            </Link>
          </p>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-6 py-6 text-center text-xs text-white/30 font-mono">
        KeyForge v2.1 · {t("auth.allRightsReserved")}
      </footer>
    </div>
  )
}
