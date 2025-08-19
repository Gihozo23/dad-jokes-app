import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Textarea } from '../components/ui/textarea'
import { Label } from '../components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import { useTranslation } from '../hooks/useTranslation'
import type { Language } from '../hooks/useLanguage'

interface CreateJokeFormProps {
  language: Language
  onSubmit: (joke: string, jokeLanguage: Language) => void
  onCancel: () => void
  initialValue?: string
  initialLanguage?: Language
  isEditing?: boolean
  error?: string | null
}

const CreateJokeForm = ({
  language,
  onSubmit,
  onCancel,
  initialValue = '',
  initialLanguage,
  isEditing = false,
  error,
}: CreateJokeFormProps) => {
  const { t } = useTranslation(language)
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(
    initialLanguage || language,
  )

  const schema = z.object({
    content: z.string().min(10, t('jokeRequired')),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { content: initialValue },
  })

  const handleFormSubmit = (data: any) => {
    onSubmit(data.content, selectedLanguage)
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-center">
          {isEditing ? t('edit') : t('createJoke')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="language">{t('language')}</Label>
            <Select
              value={selectedLanguage}
              onValueChange={(value: Language) => setSelectedLanguage(value)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="content">{t('jokeText')}</Label>
            <Textarea
              id="content"
              {...register('content')}
              className="mt-1 min-h-[120px]"
              placeholder={t('jokeText')}
            />
            {errors.content && (
              <p className="text-destructive text-sm mt-1">
                {String(errors.content.message)}
              </p>
            )}
          </div>
          {error && (
            <p className="text-red-500 text-sm mt-2">
              {typeof error === 'string' ? error : JSON.stringify(error)}
            </p>
          )}
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onCancel}>
              {t('cancel')}
            </Button>
            <Button type="submit">{isEditing ? t('save') : t('create')}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default CreateJokeForm
