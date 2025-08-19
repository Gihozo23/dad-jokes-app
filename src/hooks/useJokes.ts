import { useState, useEffect } from 'react'
import api from '../lib/api'
import type { Language } from './useLanguage'
import { useTranslation } from './useTranslation'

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
  const { t } = useTranslation(language)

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
      setError(t(err))
    } finally {
      setLoading(false)
    }
  }

  // Delete joke by id
  const deleteJoke = async (jokeId: string | number) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.delete(`/jokes/my-jokes/${jokeId}`)
      // Optionally, refetch jokes after deletion
      await fetchJokes()
      return response.data
    } catch (err: any) {
      setError(err?.message || 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJokes()
  }, [language, limit, page])

  // Create joke function for jokes/create endpoint
  const createJoke = async (content: string, language: Language) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/jokes/create', {
        content,
        language,
      })
      // Optionally, refetch jokes after creation
      await fetchJokes()
      return response.data
    } catch (err: any) {
      if (err?.response.data.flaggedWords) {
        setError(
          `${t(`inappropriateContent`)}: ${err?.response.data.flaggedWords}`,
        )
      } else {
        setError(t('error'))
      }
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Update joke for the current user
  const updateJoke = async (
    jokeId: string | number,
    content?: string,
    language?: Language,
  ) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.patch(`/jokes/my-jokes/${jokeId}`, {
        ...(content && { content }),
        ...(language && { language }),
      })
      return response.data
    } catch (err: any) {
      setError(err?.message || 'Unknown error')
      throw err
    } finally {
      setLoading(false)
    }
  }

  // Fetch jokes for the current user
  const fetchMyJokes = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get('/jokes/my-jokes')
      const data = response?.data as { jokes: Joke[] }
      return data.jokes
    } catch (err: any) {
      setError(err?.message || 'Unknown error')
      return []
    } finally {
      setLoading(false)
    }
  }

  return {
    jokes,
    loading,
    error,
    fetchJokes,
    refetch: fetchJokes,
    createJoke,
    fetchMyJokes,
    updateJoke,
    deleteJoke,
  }
}
