import { useState, useEffect } from 'react'
import { Button } from '../components/ui/button'
import { Alert, AlertDescription } from '../components/ui/alert'
import { Loader2, RefreshCw, Edit, Trash2 } from 'lucide-react'
import Header from '../components/Header'
import JokeCard from '../components/JokeCard'
import LoginForm from '../components/LoginForm'
import CreateJokeForm from '../components/CreateJokeForm'
import { useLanguage } from '../hooks/useLanguage'
import type { Language } from '../hooks/useLanguage'
import { useTranslation } from '../hooks/useTranslation'
import { useJokes } from '../hooks/useJokes'
import { useAuth } from '../hooks/useAuth'
import { toast } from 'react-hot-toast'

type View = 'jokes' | 'login' | 'create' | 'myJokes' | 'home'

interface UserJoke {
  id: string
  joke: string
  language: Language
  createdAt: Date
}

const DadJokes = () => {
  const { language, setLanguage } = useLanguage()
  const { t } = useTranslation(language)
  const {
    jokes,
    loading,
    error,
    refetch,
    createJoke,
    fetchMyJokes,
    updateJoke,
    deleteJoke,
  } = useJokes(language)
  const {
    user,
    loading: authLoading,
    login,
    signup,
    logout,
    isAuthenticated,
  } = useAuth(language)

  const [currentView, setCurrentView] = useState<View>(() => {
    // If user is authenticated, restore last view from localStorage or default to 'home'
    if (localStorage.getItem('user')) {
      const lastView = localStorage.getItem('currentView') as View | null
      return lastView &&
        ['home', 'myJokes', 'create', 'jokes'].includes(lastView)
        ? lastView
        : 'home'
    }
    return 'jokes'
  })
  const [userJokes, setUserJokes] = useState<UserJoke[]>([])
  // Fetch user's jokes when switching to myJokes view
  useEffect(() => {
    const fetchUserJokes = async () => {
      if (currentView === 'myJokes') {
        const jokes = await fetchMyJokes()
        // Convert backend joke format to UserJoke format if needed
        setUserJokes(
          jokes.map(joke => ({
            id: joke.id,
            joke: joke.content,
            language: joke.language as Language,
            createdAt: new Date(joke.createdAt),
          })),
        )
      }
    }
    fetchUserJokes()
  }, [currentView, user, refetch])
  const [editingJoke, setEditingJoke] = useState<UserJoke | null>(null)

  // Persist currentView in localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('currentView', currentView)
  }, [currentView])

  const handleLoadMore = () => {
    if (!isAuthenticated) {
      toast.error(t('loginRequired'))
      setCurrentView('login')
      return
    }
    setCurrentView('home')
  }

  const handleCreateJoke = async (jokeText: string, jokeLanguage: Language) => {
    try {
      await createJoke(jokeText, jokeLanguage)
      setCurrentView('jokes')
      toast.success(t('jokeCreated'))
    } catch (error) {
      toast.error(t('error'))
    }
  }

  const handleEditJoke = async (
    id: string,
    jokeText: string,
    jokeLanguage: Language,
  ) => {
    try {
      await updateJoke(id, jokeText, jokeLanguage)

      setEditingJoke(null)
      setCurrentView('myJokes')
      toast.success(t('jokeUpdated'))
    } catch {
      toast.error(t('error'))
    }
  }

  const handleDeleteJoke = async (id: string) => {
    try {
      await deleteJoke(id)
      setUserJokes(prev => prev.filter(joke => joke.id !== id))
      toast.success(t('jokeDeleted'))
    } catch {
      toast.error(t('error'))
    }
  }

  // Helper to get limited jokes for unauthenticated users
  const limitedJokes = jokes.slice(0, 6)

  const renderMainContent = () => {
    switch (currentView) {
      case 'login':
        return (
          <div className="max-w-md mx-auto">
            <LoginForm
              language={language}
              onLogin={login}
              onSignup={async (email, password, fullName) => {
                await signup(email, password, fullName, language)
              }}
              loading={authLoading}
              error={
                authLoading ? null : typeof error === 'string' ? error : null
              }
              onSignupSuccess={() => setCurrentView('login')}
              onLoginSuccess={() => setCurrentView('jokes')}
            />
          </div>
        )

      case 'create':
        return (
          <CreateJokeForm
            language={language}
            onSubmit={handleCreateJoke}
            onCancel={() => setCurrentView('jokes')}
            error={typeof error === 'string' ? error : null}
          />
        )

      case 'myJokes':
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">{t('myJokes')}</h2>
              {userJokes.length === 0 && (
                <p className="text-muted-foreground">{t('noJokes')}</p>
              )}
            </div>

            {editingJoke && (
              <div className="mb-6">
                <CreateJokeForm
                  language={language}
                  onSubmit={(jokeText, jokeLanguage) =>
                    handleEditJoke(editingJoke.id, jokeText, jokeLanguage)
                  }
                  onCancel={() => setEditingJoke(null)}
                  initialValue={editingJoke.joke}
                  initialLanguage={editingJoke.language}
                  isEditing
                  error={typeof error === 'string' ? error : null}
                />
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {userJokes.map(joke => (
                <div key={joke.id} className="relative">
                  <JokeCard
                    joke={{
                      id: joke.id,
                      content: joke.joke,
                      language: joke.language,
                      createdAt: joke.createdAt.toISOString(),
                    }}
                    language={language}
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingJoke(joke)}
                      className="h-8 w-8 p-0"
                    >
                      <Edit size={14} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteJoke(joke.id)}
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'home':
        return (
          <div className="space-y-8">
            <div className="text-center py-12 bg-primary text-primary-foreground rounded-lg">
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                {t('title')}
              </h1>
              <p className="text-xl md:text-2xl opacity-90">{t('subtitle')}</p>
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refetch}
                  className="mt-2"
                >
                  <RefreshCw size={16} className="mr-1" />
                  {t('loading')}
                </Button>
              </Alert>
            )}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {jokes.map(joke => (
                <JokeCard
                  key={joke.id}
                  joke={{ ...joke }}
                  language={language}
                />
              ))}
            </div>
          </div>
        )
      default:
        return (
          <div className="space-y-8">
            <div className="text-center py-12 bg-primary text-primary-foreground rounded-lg">
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                {t('title')}
              </h1>
              <p className="text-xl md:text-2xl opacity-90">{t('subtitle')}</p>
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refetch}
                  className="mt-2"
                >
                  <RefreshCw size={16} className="mr-1" />
                  {t('loading')}
                </Button>
              </Alert>
            )}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {limitedJokes.map(joke => (
                <JokeCard
                  key={joke.id}
                  joke={{ ...joke }}
                  language={language}
                />
              ))}
            </div>
            <div className="text-center">
              <Button
                onClick={handleLoadMore}
                disabled={loading}
                size="lg"
                className="px-8"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t('loading')}
                  </>
                ) : (
                  t('loadMore')
                )}
              </Button>
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        isAuthenticated={isAuthenticated}
        userFirstName={user?.fullName?.split(' ')[0] || user?.initials}
        onLogout={() => {
          logout()
          setCurrentView('jokes')
        }}
        onShowCreateJoke={() => setCurrentView('create')}
        onShowMyJokes={() => setCurrentView('myJokes')}
        onShowLogin={() => setCurrentView('login')}
      />

      <main className="container mx-auto px-4 py-8">{renderMainContent()}</main>
    </div>
  )
}

export default DadJokes
