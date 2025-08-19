import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { useTranslation } from '../hooks/useTranslation'
import type { Language } from '../hooks/useLanguage'
import { toast } from 'react-hot-toast'

interface LoginFormProps {
  language: Language
  onLogin: (email: string, password: string) => Promise<boolean>
  onSignup: (
    email: string,
    password: string,
    fullName: string,
    language: string,
  ) => Promise<void>
  loading: boolean
  error?: string | null
  onSignupSuccess?: () => void
  onLoginSuccess?: () => void
}

const LoginForm = ({
  language,
  onLogin,
  onSignup,
  loading,
  onSignupSuccess,
  onLoginSuccess,
}: LoginFormProps) => {
  const { t } = useTranslation(language)
  const [isSignup, setIsSignup] = useState(false)

  const schema = z.object({
    email: z.string().email(t('emailRequired')),
    password: z.string().min(6, t('passwordRequired')),
    ...(isSignup && {
      fullName: z.string().min(8, t('fullNameRequired')),
    }),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      if (isSignup) {
        await onSignup(
          data.email,
          data.password,
          data.fullName as string,
          language,
        )
        toast.success(t('signupSuccess'))
        setIsSignup(false)
        if (typeof onSignupSuccess === 'function') onSignupSuccess()
      } else {
        const success = await onLogin(data.email, data.password)
        if (success) {
          toast.success(t('loginSuccess'))
          if (typeof onLoginSuccess === 'function') onLoginSuccess()
        } else {
          toast.error(t('loginFailed'))
        }
      }
    } catch (error) {
      toast.error(t('error'))
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">
          {isSignup ? t('signup') : t('login')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {isSignup && (
            <div>
              <Label htmlFor="fullName">{t('fullName')}</Label>
              <Input id="fullName" {...register('fullName')} className="mt-1" />
              {errors.fullName && (
                <p className="text-destructive text-sm mt-1">
                  {String(errors.fullName.message)}
                </p>
              )}
            </div>
          )}
          <div>
            <Label htmlFor="email">{t('email')}</Label>
            <Input
              id="email"
              type="email"
              {...register('email')}
              className="mt-1"
            />
            {errors.email && (
              <p className="text-destructive text-sm mt-1">
                {String(errors.email.message)}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="password">{t('password')}</Label>
            <Input
              id="password"
              type="password"
              {...register('password')}
              className="mt-1"
            />
            {errors.password && (
              <p className="text-destructive text-sm mt-1">
                {String(errors.password.message)}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('loading') : isSignup ? t('signup') : t('login')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            onClick={() => setIsSignup(!isSignup)}
          >
            {isSignup ? t('login') : t('signup')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default LoginForm
