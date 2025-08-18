import { useState, useEffect } from 'react'
import api from '../lib/api'
import { AxiosError } from 'axios'
import { useTranslation } from './useTranslation'
import type { Language } from './useLanguage'

interface User {
  id: number
  email: string
  fullName: string
  roles: string
  language: string
  initials: string
}

export const useAuth = (language: Language) => {
  const { t } = useTranslation(language)

  const handleAxiosError = (error: AxiosError) => {
    if (error.response) {
      return (error.response.data as { message?: string }).message
    } else {
      return error.message
    }
  }
  const [user, setUser] = useState<User | null>(null)
  // Restore user and token from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
      } catch {
        setUser(null)
      }
    }
  }, [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getInitials = (fullName: string) => {
    if (!fullName) return ''
    const names = fullName.split(' ')
    if (names.length === 1) return names[0][0].toUpperCase()
    return names[0][0].toUpperCase() + (names[1]?.[0]?.toUpperCase() || '')
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      })
      if (response.status === 200) {
        const { user, access_token } = response.data as {
          user: {
            id: number
            fullName: string
            email: string
            roles: string
            language: string
          }
          access_token: string
        }
        localStorage.setItem('token', access_token)
        const userObj = {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          roles: user.roles,
          language: user.language,
          initials: getInitials(user.fullName),
        }
        setUser(userObj)
        localStorage.setItem('user', JSON.stringify(userObj))
        setError(null)
        return true
      } else {
        setError(t('loginFailed'))
        return false
      }
    } catch (error) {
      setError(handleAxiosError(error as AxiosError) || t('loginFailed'))
      return false
    } finally {
      setLoading(false)
    }
  }

  const signup = async (
    email: string,
    password: string,
    fullName: string,
    language: string,
  ) => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.post('/auth/signup', {
        email,
        password,
        fullName,
        language,
      })
      if (response.status !== 201) {
        setError(t('signupFailed'))
      }
    } catch (error) {
      setError(handleAxiosError(error as AxiosError) || t('signupFailed'))
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return {
    user,
    loading,
    error,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
  }
}
