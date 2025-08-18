import { useState, useEffect } from 'react'
import api from '../lib/api'
import type { Language } from './useLanguage'

export interface Joke {
  id: string
  content: string
  language: string
  createdAt: string
  // ...other fields as needed
}

export const useJokes = (
  language: Language,
  limit: number = 10,
  page: number = 1,
) => {
  const [jokes, setJokes] = useState<Joke[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchJokes = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get('/jokes', {
        params: {
          language,
          limit,
          page,
        },
      })

      // Type assertion to fix 'unknown' type error
      const data = response?.data as {
        jokes: Joke[]
        total: number
        page: number
        limit: number
        hasMore: boolean
      }

      const sortedJokes = data.jokes.sort(
        (a: Joke, b: Joke) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      setJokes(sortedJokes)
    } catch (err: any) {
      setError(err?.message || 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJokes()
  }, [language, limit, page])

  return {
    jokes,
    loading,
    error,
    fetchJokes,
    refetch: fetchJokes,
  }
}
