import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, BookOpen, Eye, CheckCircle } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useBooks, useAddBook, useUpdateBook, useDeleteBook, useBookStats } from '../hooks/useBooks'
import { Layout } from '../components/Layout'
import { BookCard } from '../components/BookCard'
import { BookForm } from '../components/BookForm'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Book, BookStatus } from '../types'

export function Dashboard() {
  const { user } = useAuth()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<BookStatus | 'all'>('all')

  const { data: books, isLoading } = useBooks({ status: statusFilter, query: searchQuery })
  const { data: statsData } = useBookStats()
  const stats = statsData?.stats || { total: 0, read: 0, reading: 0, 'to-read': 0 }

  const addBookMutation = useAddBook()
  const updateBookMutation = useUpdateBook()
  const deleteBookMutation = useDeleteBook()

  const filterOptions = [
    { value: 'all', label: 'All Books' },
    { value: 'to-read', label: 'To Read' },
    { value: 'reading', label: 'Currently Reading' },
    { value: 'read', label: 'Finished' }
  ]

  const handleAddBook = async (data: any) => {
    await addBookMutation.mutateAsync(data)
    setShowAddModal(false)
  }

  const handleEditBook = async (data: any) => {
    if (editingBook) {
      await updateBookMutation.mutateAsync({ id: editingBook._id, bookData: data })
      setEditingBook(null)
    }
  }

  const handleStatusChange = async (id: string, status: BookStatus) => {
    await updateBookMutation.mutateAsync({ id, bookData: { status } })
  }

  const handleDeleteBook = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      await deleteBookMutation.mutateAsync(id)
    }
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Welcome back, {user?.username}! 👋
            </h1>
            <p className="text-muted-foreground mt-1">
              Ready to discover your next great read?
            </p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="mt-4 md:mt-0"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Book
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div whileHover={{ scale: 1.02 }} className="bg-card rounded-2xl p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Books</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <BookOpen className="h-8 w-8 text-primary" />
            </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="bg-card rounded-2xl p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">To Read</p>
                <p className="text-2xl font-bold text-foreground">{stats['to-read']}</p>
              </div>
              <Eye className="h-8 w-8 text-muted-foreground" />
            </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="bg-card rounded-2xl p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Reading</p>
                <p className="text-2xl font-bold text-blue-500">{stats.reading}</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-500" />
            </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="bg-card rounded-2xl p-6 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-500">{stats.read}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </motion.div>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-2xl p-6 border shadow-sm">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search books by title, author, or genre..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="md:w-48">
              <Select
                options={filterOptions}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as BookStatus | 'all')}
              />
            </div>
          </div>
        </div>

        {/* Books Grid */}
        <div className="space-y-6">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-card rounded-2xl border shadow-sm overflow-hidden animate-pulse">
                  <div className="aspect-[2/3] bg-muted" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-muted rounded" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : books && books.length > 0 ? (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              <AnimatePresence>
                {books.map((book) => (
                  <BookCard
                    key={book._id}
                    book={book}
                    onEdit={setEditingBook}
                    onDelete={handleDeleteBook}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {searchQuery || statusFilter !== 'all' ? 'No books found' : 'No books yet'}
              </h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your search or filter criteria'
                  : 'Start building your library by adding your first book'
                }
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Button onClick={() => setShowAddModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Book
                </Button>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Add Book Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Book"
      >
        <BookForm
          onSubmit={handleAddBook}
          onCancel={() => setShowAddModal(false)}
          isSubmitting={addBookMutation.isPending}
        />
      </Modal>

      {/* Edit Book Modal */}
      <Modal
        isOpen={!!editingBook}
        onClose={() => setEditingBook(null)}
        title="Edit Book"
      >
        <BookForm
          book={editingBook || undefined}
          onSubmit={handleEditBook}
          onCancel={() => setEditingBook(null)}
          isSubmitting={updateBookMutation.isPending}
        />
      </Modal>
    </Layout>
  )
}
