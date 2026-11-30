import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import {
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  LoaderCircle,
  MessageSquare,
  MoveUpRight,
  Search,
  Send,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../../components/ThemeToggle'
import { api, getApiError } from '../../lib/api'
import { authToken } from '../../lib/auth'

type AuthMode = 'login' | 'register'
type LoginResponse = { access_token: string; token_type: 'bearer' }
type RegisterPayload = { name: string; email: string; password: string }

const CURRENT_YEAR = new Date().getFullYear()

const taglines = [
  'Keep every opportunity in sight.',
  'A good next step starts here.',
  'Follow the path to your next role.',
]

const pipelineStages = [
  {
    key: 'Applied',
    label: 'Applied',
    detail: 'Application submitted & logged',
    color: '#1E90FF',
    icon: Send,
  },
  {
    key: 'Screening',
    label: 'Screening',
    detail: 'Recruiter review & intro call',
    color: '#8A2BE2',
    icon: Search,
  },
  {
    key: 'Assessment',
    label: 'Assessment',
    detail: 'Technical or case-study round',
    color: '#FFA07A',
    icon: ClipboardCheck,
  },
  {
    key: 'Interview',
    label: 'Interview',
    detail: 'Panel & hiring manager chats',
    color: '#FFD700',
    icon: MessageSquare,
  },
  {
    key: 'Offer',
    label: 'Offer',
    detail: 'Compensation & terms review',
    color: '#90EE90',
    icon: Award,
  },
  {
    key: 'Selected',
    label: 'Selected',
    detail: 'Offer accepted — congrats!',
    color: '#008000',
    icon: CheckCircle2,
  },
] as const

const particles = [
  { left: '5%', delay: '-4s', duration: '21s', size: 112, rotation: '-6deg', status: 'Applied' },
  { left: '17%', delay: '-16s', duration: '26s', size: 124, rotation: '7deg', status: 'Interview' },
  { left: '29%', delay: '-9s', duration: '22s', size: 104, rotation: '-4deg', status: 'Screening' },
  { left: '42%', delay: '-23s', duration: '29s', size: 120, rotation: '5deg', status: 'Offer' },
  { left: '55%', delay: '-3s', duration: '24s', size: 108, rotation: '-7deg', status: 'Assessment' },
  { left: '67%', delay: '-19s', duration: '27s', size: 128, rotation: '4deg', status: 'Selected' },
  { left: '79%', delay: '-12s', duration: '20s', size: 110, rotation: '-5deg', status: 'Interview' },
  { left: '89%', delay: '-26s', duration: '30s', size: 116, rotation: '6deg', status: 'Applied' },
]

function PathwayShowcase() {
  const [activeStage, setActiveStage] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const resumeTimerRef = useRef<number | null>(null)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion || isPaused) return
    const timer = window.setInterval(() => {
      setActiveStage((current) => (current + 1) % pipelineStages.length)
    }, 2200)
    return () => window.clearInterval(timer)
  }, [reduceMotion, isPaused])

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current)
      }
    }
  }, [])

  function selectStage(index: number) {
    setActiveStage(index)
    setIsPaused(true)
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current)
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false)
    }, 5000)
  }

  const currentStage = pipelineStages[activeStage]
  const progressRatio = activeStage / (pipelineStages.length - 1)

  return (
    <div
      className="auth-path-card"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="pathway-header">
        <span className="pathway-title">Application Journey</span>
        <span className="pathway-badge" style={{ ['--stage-color' as string]: currentStage.color }}>
          <span className="pathway-badge-dot" />
          Step {activeStage + 1} of {pipelineStages.length} · {currentStage.label}
        </span>
      </div>

      <div
        className="pathway-stepper"
        role="group"
        aria-label="Job application stages from Applied to Selected"
      >
        <div className="pathway-track" aria-hidden="true">
          <div className="pathway-track-bg" />
          <motion.div
            className="pathway-track-fill"
            initial={false}
            animate={{ scaleX: progressRatio }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 220, damping: 26 }
            }
          />
        </div>

        {pipelineStages.map((stage, index) => {
          const Icon = stage.icon
          const isCompleted = index < activeStage
          const isActive = index === activeStage
          const state = isActive ? 'active' : isCompleted ? 'completed' : 'upcoming'

          return (
            <button
              key={stage.key}
              type="button"
              className={`pathway-step pathway-step-${state}`}
              style={{ ['--node-color' as string]: stage.color }}
              onClick={() => selectStage(index)}
              aria-current={isActive ? 'step' : undefined}
              aria-label={`${stage.label}: ${stage.detail}`}
            >
              <span className="pathway-node-wrap">
                {isActive && !reduceMotion && (
                  <motion.span
                    className="pathway-node-halo"
                    initial={{ scale: 0.85, opacity: 0.6 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <motion.span
                  className="pathway-node"
                  animate={
                    reduceMotion
                      ? undefined
                      : { scale: isActive ? 1.12 : 1 }
                  }
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                >
                  {isCompleted ? <Check size={13} strokeWidth={2.8} /> : <Icon size={13} strokeWidth={2.2} />}
                </motion.span>
              </span>
              <span className="pathway-label">{stage.label}</span>
            </button>
          )
        })}
      </div>

      <div className="pathway-footer">
        <AnimatePresence mode="wait">
          <motion.p
            key={currentStage.key}
            className="pathway-detail"
            initial={reduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <strong>{currentStage.label}:</strong> {currentStage.detail}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}

function FloatingApplication({ index }: { index: number }) {
  const item = particles[index]
  return (
    <motion.div
      aria-hidden="true"
      className={`float-application float-application-${index % 3}`}
      style={{ left: item.left, width: item.size, rotate: item.rotation }}
      initial={{ y: '18vh', opacity: 0 }}
      animate={{ y: '-122vh', opacity: [0, 0.58, 0.5, 0] }}
      transition={{
        duration: Number.parseInt(item.duration),
        delay: Number.parseInt(item.delay),
        repeat: Infinity,
        ease: 'linear',
      }}
    >
      <i className="float-avatar" />
      <span>
        <i />
        <i />
      </span>
      <span className="float-status">{item.status}</span>
    </motion.div>
  )
}

export function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const reduceMotion = useReducedMotion()
  const mode: AuthMode = location.pathname === '/register' ? 'register' : 'login'
  const [tagline, setTagline] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errorState, setErrorState] = useState<{ mode: AuthMode; message: string }>({
    mode,
    message: '',
  })
  const error = errorState.mode === mode ? errorState.message : ''
  const [busy, setBusy] = useState(false)

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const glowX = useSpring(pointerX, { stiffness: 60, damping: 20 })
  const glowY = useSpring(pointerY, { stiffness: 60, damping: 20 })

  useEffect(() => {
    const timer = window.setInterval(() => setTagline((current) => (current + 1) % taglines.length), 3600)
    return () => window.clearInterval(timer)
  }, [])

  function handleScenePointerMove(event: MouseEvent<HTMLElement>) {
    if (reduceMotion) return
    const { innerWidth, innerHeight } = window
    const offsetX = (event.clientX / innerWidth - 0.5) * 32
    const offsetY = (event.clientY / innerHeight - 0.5) * 32
    pointerX.set(offsetX)
    pointerY.set(offsetY)
  }

  function switchMode(nextMode: AuthMode) {
    setErrorState({ mode: nextMode, message: '' })
    navigate(nextMode === 'register' ? '/register' : '/login')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorState({ mode, message: '' })
    setBusy(true)
    try {
      let token: string
      if (mode === 'register') {
        const payload: RegisterPayload = { name: name.trim(), email: email.trim(), password }
        await api.post('/auth/register', payload)
        const login = await api.post<LoginResponse>('/auth/login', { email: payload.email, password })
        token = login.data.access_token
      } else {
        const login = await api.post<LoginResponse>('/auth/login', { email: email.trim(), password })
        token = login.data.access_token
      }
      authToken.set(token)
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      setErrorState({
        mode,
        message: getApiError(requestError, 'We could not complete that request. Please try again.'),
      })
    } finally {
      setBusy(false)
    }
  }

  const passwordScore = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^\w\s]/.test(password),
  ].filter(Boolean).length

  return (
    <main className="auth-scene" onMouseMove={handleScenePointerMove}>
      <motion.div
        className="auth-glow auth-glow-coral"
        aria-hidden="true"
        style={reduceMotion ? undefined : { x: glowX, y: glowY }}
      />
      <motion.div
        className="auth-glow auth-glow-apricot"
        aria-hidden="true"
        style={reduceMotion ? undefined : { x: glowX, y: glowY }}
      />
      {!reduceMotion && (
        <div className="auth-particles" aria-hidden="true">
          {particles.map((_, index) => (
            <FloatingApplication key={index} index={index} />
          ))}
        </div>
      )}

      <Link to="/login" className="auth-wordmark" aria-label="ApplyArc home">
        <span className="wordmark-icon">A</span>
        <span>
          ApplyArc<span className="wordmark-period">.</span>
        </span>
      </Link>

      <ThemeToggle showLabel className="auth-theme-toggle" />

      <div className="auth-layout">
        <motion.section
          className="auth-story"
          initial={reduceMotion ? false : { opacity: 0, x: -22 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="auth-kicker">
            <span /> YOUR SEARCH, WITH A SENSE OF DIRECTION
          </span>
          <h1>
            Every next step
            <br />
            has a <em>path.</em>
          </h1>
          <p className="auth-story-copy">
            Keep the details close. Make space for the conversations that move you forward.
          </p>

          <PathwayShowcase />

          <div className="auth-story-foot">
            <span className="story-spark">✳</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={tagline}
                initial={reduceMotion ? false : { opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
              >
                {taglines[tagline]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.section>

        <motion.section
          className="auth-card-wrap"
          initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 22, delay: 0.12 }}
        >
          <div className="auth-card">
            <div className="auth-card-heading">
              <span className="auth-card-spark">✳</span>
              <p className="auth-kicker">{mode === 'login' ? 'GOOD TO SEE YOU' : 'A FRESH START'}</p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
                  <p className="auth-card-subtitle">
                    {mode === 'login'
                      ? 'Pick up where your next opportunity begins.'
                      : 'A little more clarity for the road ahead.'}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
              {(['login', 'register'] as const).map((tabMode) => {
                const selected = mode === tabMode
                return (
                  <button
                    key={tabMode}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`auth-mode-tab ${selected ? 'is-active' : ''}`}
                    onClick={() => switchMode(tabMode)}
                  >
                    {selected && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        className="auth-mode-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      />
                    )}
                    <span className="auth-mode-label">
                      {tabMode === 'login' ? 'Sign in' : 'Create account'}
                    </span>
                  </button>
                )
              })}
            </div>

            <form className="auth-form" onSubmit={submit}>
              <AnimatePresence initial={false}>
                {mode === 'register' && (
                  <motion.div
                    className="auth-field"
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                  >
                    <label htmlFor="auth-name">Full name</label>
                    <input
                      id="auth-name"
                      autoComplete="name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      maxLength={100}
                      placeholder="Your name"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="auth-field">
                <label htmlFor="auth-email">Email address</label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password">Password</label>
                <div className="password-control">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={8}
                    maxLength={128}
                    placeholder="At least 8 characters"
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    onClick={() => setShowPassword((shown) => !shown)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {mode === 'register' && (
                  <div className="password-meter" aria-label={`Password strength: ${passwordScore} of 4`}>
                    <span style={{ width: `${passwordScore * 25}%` }} data-score={passwordScore} />
                  </div>
                )}
              </div>

              <AnimatePresence initial={false}>
                {error && (
                  <motion.p
                    className="auth-error"
                    role="alert"
                    initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <button className="auth-submit" type="submit" disabled={busy}>
                {busy ? (
                  <>
                    <LoaderCircle className="auth-spinner" size={17} />{' '}
                    {mode === 'login' ? 'Signing in' : 'Creating account'}
                  </>
                ) : (
                  <>
                    {mode === 'login' ? 'Sign in' : 'Create account'} <MoveUpRight size={17} />
                  </>
                )}
              </button>
            </form>

            <div className="auth-switch">
              <span>{mode === 'login' ? 'New to ApplyArc?' : 'Already have an account?'}</span>
              <button type="button" onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}>
                {mode === 'login' ? 'Create an account' : 'Sign in'}
              </button>
            </div>
            <p className="auth-privacy">
              Your account details stay yours. We only use them to keep your search in sync.
            </p>
          </div>
          <p className="auth-copyright">
            MADE FOR THE MOMENT BEFORE WHAT&apos;S NEXT <span>© {CURRENT_YEAR} APPLYARC</span>
          </p>
        </motion.section>
      </div>
    </main>
  )
}
