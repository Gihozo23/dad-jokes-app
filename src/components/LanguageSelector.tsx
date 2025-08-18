import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Language } from '@/hooks/useLanguage'
import { useTranslation } from '@/hooks/useTranslation'

interface LanguageSelectorProps {
  language: Language
  onLanguageChange: (language: Language) => void
}

const LanguageSelector = ({
  language,
  onLanguageChange,
}: LanguageSelectorProps) => {
  const { t } = useTranslation(language)

  const languages = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Español' },
    { value: 'fr', label: 'Français' },
  ]

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-foreground">
        {t('language')}:
      </span>
      <Select
        value={language}
        onValueChange={(value: Language) => onLanguageChange(value)}
      >
        <SelectTrigger className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {languages.map(lang => (
            <SelectItem key={lang.value} value={lang.value}>
              {lang.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

export default LanguageSelector
