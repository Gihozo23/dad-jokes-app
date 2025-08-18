import { useState, useEffect } from 'react'
import type { Language } from './useLanguage'

export interface Joke {
  id: number
  joke: string
  safe: boolean
  lang: string
}

interface JokeAPIResponse {
  error: boolean
  jokes?: Joke[]
  joke?: string
  id?: number
  safe?: boolean
  lang?: string
}

const API_BASE = 'https://v2.jokeapi.dev/joke'

export const useJokes = (language: Language) => {
  const [jokes, setJokes] = useState<Joke[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const languageCode =
    language === 'en' ? 'en' : language === 'es' ? 'es' : 'fr'

  const fetchJokes = async (amount: number = 10) => {
    setLoading(true)
    setError(null)

    try {
      const url = `${API_BASE}/Any?lang=${languageCode}&amount=${amount}&type=single&blacklistFlags=nsfw,religious,political,racist,sexist,explicit`
      const response = await fetch(url)
      const data: JokeAPIResponse = await response.json()

      if (data.error) {
        throw new Error('Failed to fetch jokes')
      }

      const jokesData = data.jokes || [data]
      const filteredJokes = jokesData
        .filter((joke: any) => joke.type === 'single' && joke.joke)
        .map((joke: any) => ({
          id: joke.id || Date.now(),
          joke: joke.joke,
          safe: joke.safe || true,
          lang: joke.lang || languageCode,
        }))

      setJokes(prev => [...prev, ...filteredJokes])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setJokes([])
    fetchJokes(10)
  }, [language])

  return {
    jokes,
    loading,
    error,
    fetchJokes,
    refetch: () => fetchJokes(10),
  }
}
