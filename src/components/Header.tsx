import { Button } from '@/components/ui/button'
import { User, LogOut, Plus, BookOpen } from 'lucide-react'
import LanguageSelector from './LanguageSelector'
import type { Language } from '@/hooks/useLanguage'
import { useTranslation } from '@/hooks/useTranslation'

interface HeaderProps {
  language: Language
  onLanguageChange: (language: Language) => void
  isAuthenticated: boolean
  userFirstName?: string
  onLogout: () => void
  onShowCreateJoke: () => void
  onShowMyJokes: () => void
  onShowLogin: () => void
}

const Header = ({
  language,
  onLanguageChange,
  isAuthenticated,
  userFirstName,
  onLogout,
  onShowCreateJoke,
  onShowMyJokes,
  onShowLogin,
}: HeaderProps) => {
  const { t } = useTranslation(language)

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-background/80">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-primary">{t('title')}</h1>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSelector
              language={language}
              onLanguageChange={onLanguageChange}
            />

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onShowCreateJoke}
                  className="hidden sm:flex items-center gap-2"
                >
                  <Plus size={16} />
                  {t('createJoke')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onShowMyJokes}
                  className="hidden sm:flex items-center gap-2"
                >
                  <BookOpen size={16} />
                  {t('myJokes')}
                </Button>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User size={16} />
                  <span className="hidden sm:inline">{userFirstName}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={onLogout}>
                  <LogOut size={16} />
                  <span className="hidden sm:inline ml-1">{t('logout')}</span>
                </Button>
              </div>
            ) : (
              <Button variant="default" onClick={onShowLogin}>
                {t('login')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
