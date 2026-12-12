import { useCallback, useEffect, useState } from 'react'
import { ScreenTransition } from './components/ScreenTransition'
import { Starfield } from './components/Starfield'
import { QUESTIONS, type StepId } from './constants'
import { useProgress } from './hooks/useProgress'
import { PasswordScreen } from './screens/PasswordScreen'
import { QuestionScreen } from './screens/QuestionScreen'
import { VideoScreen } from './screens/VideoScreen'
import { WaitScreen } from './screens/WaitScreen'
import { WelcomeScreen } from './screens/WelcomeScreen'
import './App.css'

export default function App() {
  const { step, advance, setStep } = useProgress()
  const [videoPlayNonce, setVideoPlayNonce] = useState(0)

  useEffect(() => {
    document.getElementById('root')?.setAttribute('data-app-ready', 'true')
  }, [])

  useEffect(() => {
    document.body.dataset.step = step
  }, [step])

  const handleWaitConfirm = useCallback(() => {
    setVideoPlayNonce((n) => n + 1)
    setStep('video')
  }, [setStep])

  const renderStep = (id: StepId) => {
    switch (id) {
      case 'welcome':
        return <WelcomeScreen onConfirm={advance} />
      case 'password':
        return <PasswordScreen onSuccess={advance} />
      case 'q1':
      case 'q2':
      case 'q3': {
        const qIndex = QUESTIONS.findIndex((q) => q.id === id)
        const q = QUESTIONS[qIndex]
        return (
          <QuestionScreen
            question={q}
            number={qIndex + 1}
            onSuccess={advance}
          />
        )
      }
      case 'wait':
        return <WaitScreen onConfirm={handleWaitConfirm} />
      case 'video':
        return (
          <VideoScreen
            playNonce={videoPlayNonce}
            onBack={() => setStep('wait')}
          />
        )
      default:
        return null
    }
  }

  const hideChrome = step === 'video'

  return (
    <div className="app-shell">
      <Starfield />
      {!hideChrome && (
        <header className="app-header">
          <span className="castle-icon" aria-hidden="true">
            🏰
          </span>
          <span className="app-header-title">Secret Surprise</span>
        </header>
      )}
      <main className={`app-main ${hideChrome ? 'app-main--video' : ''}`}>
        <ScreenTransition screenKey={step}>
          {renderStep(step)}
        </ScreenTransition>
      </main>
    </div>
  )
}