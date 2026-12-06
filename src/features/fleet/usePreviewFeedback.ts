import { useEffect, useState } from 'react'
import type { Tone } from '../../components/ui'

export function usePreviewFeedback() {
  const [feedback, setFeedback] = useState({ message: '', tone: 'info' as Tone })
  useEffect(() => {
    if (!feedback.message) return
    const timeout = window.setTimeout(() => setFeedback(current => ({ ...current, message: '' })), 5000)
    return () => window.clearTimeout(timeout)
  }, [feedback])
  return { feedback, notify: (message: string, tone: Tone = 'info') => setFeedback({ message, tone }), dismiss: () => setFeedback(current => ({ ...current, message: '' })) }
}
