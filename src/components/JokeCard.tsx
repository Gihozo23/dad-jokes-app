import { Card, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { MessageCircle, XIcon } from 'lucide-react'
import type { Joke } from '../hooks/useJokes'
import { shareOnWhatsApp, shareOnTwitter } from '../utils/shareUtils'
import { useTranslation } from '../hooks/useTranslation'
import type { Language } from '../hooks/useLanguage'

interface JokeCardProps {
  joke: Joke
  language: Language
  className?: string
}

const JokeCard = ({ joke, language, className = '' }: JokeCardProps) => {
  const { t } = useTranslation(language)

  return (
    <Card
      className={`bg-gradient-card shadow-joke hover:shadow-joke-hover transition-all duration-300 transform hover:-translate-y-1 animate-fade-in ${className}`}
    >
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex-1 flex items-start">
          <p className="text-foreground text-lg leading-relaxed mb-4 font-medium w-full min-h-[72px]">
            {joke.content}
          </p>
        </div>
        <div className="flex justify-center gap-2 mt-auto ">
          <Button
            variant="outline"
            size="sm"
            onClick={() => shareOnWhatsApp(joke.content)}
            className="flex items-center gap-2 hover:bg-secondary hover:text-secondary-foreground"
          >
            <MessageCircle size={16} />
            <span className="hidden sm:inline">{t('shareOnWhatsApp')}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => shareOnTwitter(joke.content)}
            className="flex items-center gap-2 hover:bg-accent hover:text-accent-foreground"
          >
            <XIcon size={16} />
            <span className="hidden sm:inline">{t('shareOnTwitter')}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default JokeCard
