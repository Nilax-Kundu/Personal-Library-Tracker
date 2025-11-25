import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { BookOpen, Mail, Lock, User as UserIcon } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { Link } from 'react-router-dom'

interface LoginForm {
  email: string
  password: string
}

interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const { login, register: registerUser, isLoading } = useAuth()

  const loginForm = useForm<LoginForm>()
  const registerForm = useForm<RegisterForm>()

  const handleLogin = async (data: LoginForm) => {
    try {
      await login(data.email, data.password)
    } catch (error) {
      // Error is handled in AuthContext
    }
  }

  const handleRegister = async (data: RegisterForm) => {
    if (data.password !== data.confirmPassword) {
      registerForm.setError('confirmPassword', {
        message: 'Passwords do not match'
      })
      return
    }

    try {
      await registerUser(data.name, data.email, data.password)
    } catch (error) {
      // Error is handled in AuthContext
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <Link to="/" className="text-center mb-8 block">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring' }}
            className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-4"
          >
            <BookOpen className="h-8 w-8 text-primary-foreground" />
          </motion.div>
          <h1 className="text-3xl font-bold text-foreground mb-2">LibraryTracker</h1>
          <p className="text-muted-foreground">Track your personal book collection with style</p>
        </Link>

        <motion.div
          layout
          className="bg-card rounded-2xl border shadow-xl p-8"
        >
          <div className="flex mb-6 bg-muted p-1 rounded-lg">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                isLogin
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                !isLogin
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Sign Up
            </button>
          </div>

          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={loginForm.handleSubmit(handleLogin)}
                className="space-y-4"
              >
                <Input
                  label="Email"
                  type="email"
                  {...loginForm.register('email', { required: 'Email is required' })}
                  error={loginForm.formState.errors.email?.message}
                  placeholder="demo@example.com"
                />

                <Input
                  label="Password"
                  type="password"
                  {...loginForm.register('password', { required: 'Password is required' })}
                  error={loginForm.formState.errors.password?.message}
                  placeholder="password123"
                />

                <Button type="submit" className="w-full mt-6" isLoading={isLoading}>
                  <Mail className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              </motion.form>
            ) : (
              <motion.form
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                onSubmit={registerForm.handleSubmit(handleRegister)}
                className="space-y-4"
              >
                <Input
                  label="Full Name"
                  {...registerForm.register('name', { required: 'Name is required' })}
                  error={registerForm.formState.errors.name?.message}
                  placeholder="Thomas Gate"
                />
                <Input
                  label="Email"
                  type="email"
                  {...registerForm.register('email', { required: 'Email is required' })}
                  error={registerForm.formState.errors.email?.message}
                  placeholder="thomasgate@example.com"
                />
                <Input
                  label="Password"
                  type="password"
                  {...registerForm.register('password', { required: 'Password is required', minLength: { value: 6, message: 'Password must be at least 6 characters' } })}
                  error={registerForm.formState.errors.password?.message}
                  placeholder="••••••••"
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  {...registerForm.register('confirmPassword', { required: 'Please confirm your password' })}
                  error={registerForm.formState.errors.confirmPassword?.message}
                  placeholder="••••••••"
                />
                <Button type="submit" className="w-full mt-6" isLoading={isLoading}>
                  <UserIcon className="h-4 w-4 mr-2" />
                  Create Account
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  )
}
