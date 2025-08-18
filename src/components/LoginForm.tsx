import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/hooks/useTranslation'
import type { Language } from '@/hooks/useLanguage'
import { useToast } from '@/hooks/use-toast'

interface LoginFormProps {
  language: Language
  onLogin: (email: string, password: string) => Promise<void>
  onSignup: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
  ) => Promise<void>
  loading: boolean
}

const LoginForm = ({
  language,
  onLogin,
  onSignup,
  loading,
}: LoginFormProps) => {
  const { t } = useTranslation(language)
  const { toast } = useToast()
  const [isSignup, setIsSignup] = useState(false)

  const schema = z.object({
    email: z.string().email(t('emailRequired')),
    password: z.string().min(6, t('passwordRequired')),
    ...(isSignup && {
      firstName: z.string().min(1, t('firstNameRequired')),
      lastName: z.string().min(1, t('lastNameRequired')),
    }),
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: any) => {
    try {
      if (isSignup) {
        await onSignup(data.email, data.password, data.firstName, data.lastName)
        toast({ title: t('signupSuccess') })
      } else {
        await onLogin(data.email, data.password)
        toast({ title: t('loginSuccess') })
      }
    } catch (error) {
      toast({ title: t('error'), variant: 'destructive' })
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
            <>
              <div>
                <Label htmlFor="firstName">{t('firstName')}</Label>
                <Input
                  id="firstName"
                  {...register('firstName')}
                  className="mt-1"
                />
                {errors.firstName && (
                  <p className="text-destructive text-sm mt-1">
                    {String(errors.firstName.message)}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="lastName">{t('lastName')}</Label>
                <Input
                  id="lastName"
                  {...register('lastName')}
                  className="mt-1"
                />
                {errors.lastName && (
                  <p className="text-destructive text-sm mt-1">
                    {String(errors.lastName.message)}
                  </p>
                )}
              </div>
            </>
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
