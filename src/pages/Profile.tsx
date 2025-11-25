import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Edit3, Mail, Calendar, BookOpen, TrendingUp } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useBookStats } from '../hooks/useBooks'
import { Layout } from '../components/Layout'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { useForm } from 'react-hook-form'
import { formatDate } from '../lib/utils'
import api from '../api'
import toast from 'react-hot-toast'

interface ProfileFormData {
  username: string
  email: string
  avatar?: string
}

export function Profile() {
  const { user } = useAuth()
  const { data: statsData } = useBookStats()
  const [showEditModal, setShowEditModal] = useState(false)
  
  const stats = statsData?.stats || { total: 0, read: 0, reading: 0, 'to-read': 0 }
  const recentBooks = statsData?.recentBooks || []

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch
  } = useForm<ProfileFormData>({
    defaultValues: {
      username: user?.username || '',
      email: user?.email || '',
      avatar: user?.avatar || ''
    }
  })

  const avatarUrl = watch('avatar')

  const handleUpdateProfile = async (data: ProfileFormData) => {
    try {
      await api.put('/auth/profile', data)
      toast.success('Profile updated successfully!')
      // Note: In a real app, you'd update the user in AuthContext here
      setShowEditModal(false)
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    }
  }

  if (!user) return null

  return (
    <Layout>
      <div className="space-y-8">
        {/* Profile Header */}
        <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-32"></div>
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-6 -mt-16">
              <div className="relative">
                {user.avatar ? (
                  <img
                    className="h-32 w-32 rounded-2xl border-4 border-card shadow-lg object-cover"
                    src={user.avatar}
                    alt={user.username}
                  />
                ) : (
                  <div className="h-32 w-32 rounded-2xl border-4 border-card shadow-lg bg-primary flex items-center justify-center">
                    <span className="text-4xl font-bold text-primary-foreground">
                      {user.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="mt-4 sm:mt-0 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">{user.username}</h1>
                    <p className="text-muted-foreground flex items-center mt-1">
                      <Mail className="h-4 w-4 mr-1" />
                      {user.email}
                    </p>
                  </div>
                  <Button
                    onClick={() => setShowEditModal(true)}
                    variant="outline"
                    className="mt-4 sm:mt-0"
                  >
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div whileHover={{ scale: 1.02 }} className="bg-card rounded-2xl p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Books</p>
                <p className="text-3xl font-bold text-foreground">{stats.total}</p>
              </div>
              <BookOpen className="h-10 w-10 text-primary" />
            </div>
            <div className="mt-4">
              <div className="flex items-center text-sm text-green-500">
                <TrendingUp className="h-4 w-4 mr-1" />
                <span>Your growing library</span>
              </div>
            </div>
          </motion.div>
          {/* Other stat cards */}
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-2xl shadow-sm border p-6">
          <h2 className="text-xl font-semibold text-foreground mb-6">Recent Activity</h2>
          
          {recentBooks.length > 0 ? (
            <div className="space-y-4">
              {recentBooks.map((book: any) => (
                <motion.div
                  key={book._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center space-x-4 p-4 rounded-xl bg-accent/50 hover:bg-accent transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-foreground truncate">
                      {book.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">by {book.author}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        Added {formatDate(new Date(book.createdAt))}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No books added yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleSubmit(handleUpdateProfile)} className="space-y-4">
          <Input
            label="Full Name"
            {...register('username', { required: 'Name is required' })}
            error={errors.username?.message}
          />
          <Input
            label="Email"
            type="email"
            {...register('email', { required: 'Email is required' })}
            error={errors.email?.message}
          />
          <Input
            label="Avatar URL (optional)"
            {...register('avatar')}
            error={errors.avatar?.message}
          />
          {avatarUrl && (
            <div className="flex justify-center">
              <img src={avatarUrl} alt="Avatar preview" className="h-20 w-20 rounded-full object-cover" />
            </div>
          )}
          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1" isLoading={isSubmitting}>Update Profile</Button>
            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)} disabled={isSubmitting}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </Layout>
  )
}
