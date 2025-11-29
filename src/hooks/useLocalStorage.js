import { useCallback, useEffect, useState } from 'react'

export default function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initialValue
    } catch (e) {
      console.warn('useLocalStorage parse error', e)
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch (e) {
      console.warn('useLocalStorage write error', e)
    }
  }, [key, state])

  const set = useCallback((v) => {
    setState((prev) => (typeof v === 'function' ? v(prev) : v))
  }, [])

  return [state, set]
}
