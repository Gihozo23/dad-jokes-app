import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, RefreshCw, Edit, Trash2 } from 'lucide-react'
import Header from '@/components/Header'
import JokeCard from '@/components/JokeCard'
import LoginForm from '@/components/LoginForm'
import CreateJokeForm from '@/components/CreateJokeForm'
import { useLanguage } from '@/hooks/useLanguage'
import type { Language } from '@/hooks/useLanguage'
import { useTranslation } from '@/hooks/useTranslation'
import { useJokes } from '@/hooks/useJokes'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/use-toast'

type View = 'jokes' | 'login' | 'create' | 'myJokes'

interface UserJoke {
  id: string
  joke: string
  language: Language
  createdAt: Date
}

const DadJokes = () => {
  const { language, setLanguage } = useLanguage()
  const { t } = useTranslation(language)
  const { jokes, loading, error, fetchJokes, refetch } = useJokes(language)
  const {
    user,
    loading: authLoading,
    login,
    signup,
    logout,
    isAuthenticated,
  } = useAuth()
  const { toast } = useToast()

  const [currentView, setCurrentView] = useState<View>('jokes')
  const [userJokes, setUserJokes] = useState<UserJoke[]>([])
  const [editingJoke, setEditingJoke] = useState<UserJoke | null>(null)

  const handleLoadMore = () => {
    if (!isAuthenticated) {
      toast({
        title: t('loginRequired'),
        description: t('loginRequired'),
        variant: 'destructive',
      })
      setCurrentView('login')
      return
    }
    fetchJokes(5)
  }

  const handleCreateJoke = (jokeText: string, jokeLanguage: Language) => {
    const newJoke: UserJoke = {
      id: Date.now().toString(),
      joke: jokeText,
      language: jokeLanguage,
      createdAt: new Date(),
    }
    setUserJokes(prev => [newJoke, ...prev])
    setCurrentView('jokes')
    toast({ title: t('jokeCreated') })
  }

  const handleEditJoke = (
    id: string,
    jokeText: string,
    jokeLanguage: Language,
  ) => {
    setUserJokes(prev =>
      prev.map(joke =>
        joke.id === id
          ? { ...joke, joke: jokeText, language: jokeLanguage }
          : joke,
      ),
    )
    setEditingJoke(null)
    setCurrentView('myJokes')
    toast({ title: t('jokeUpdated') })
  }

  const handleDeleteJoke = (id: string) => {
    setUserJokes(prev => prev.filter(joke => joke.id !== id))
    toast({ title: t('jokeDeleted') })
  }

  const renderMainContent = () => {
    switch (currentView) {
      case 'login':
        return (
          <div className="max-w-md mx-auto">
            <LoginForm
              language={language}
              onLogin={login}
              onSignup={(email, password, firstName, lastName) =>
                signup(email, password, firstName, lastName)
              }
              loading={authLoading}
            />
          </div>
        )

      case 'create':
        return (
          <CreateJokeForm
            language={language}
            onSubmit={handleCreateJoke}
            onCancel={() => setCurrentView('jokes')}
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
                />
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {userJokes.map(joke => (
                <div key={joke.id} className="relative">
                  <JokeCard
                    joke={{
                      id: parseInt(joke.id),
                      joke: joke.joke,
                      safe: true,
                      lang: language,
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

      default:
        return (
          <div className="space-y-8">
            {/* Hero Section */}
            <div className="text-center py-12 bg-primary text-primary-foreground rounded-lg">
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                {t('title')}
              </h1>
              <p className="text-xl md:text-2xl opacity-90">{t('subtitle')}</p>
            </div>

            {/* Error Display */}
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

            {/* Jokes Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {jokes.map(joke => (
                <JokeCard key={joke.id} joke={joke} language={language} />
              ))}
            </div>

            {/* Load More Button */}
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
        userFirstName={user?.firstName}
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
