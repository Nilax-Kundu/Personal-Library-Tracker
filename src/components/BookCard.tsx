import React from 'react'
import { motion } from 'framer-motion'
import { MoreVertical, Edit, Trash2 } from 'lucide-react'
import { Book, BookStatus } from '../types'
import { Button } from './ui/Button'
import { useState } from 'react'

interface BookCardProps {
  book: Book
  onEdit: (book: Book) => void
  onDelete: (id: string) => void
  onStatusChange: (id: string, status: BookStatus) => void
}

const statusConfig = {
  'to-read': { label: 'To Read', color: 'bg-muted text-muted-foreground' },
  'reading': { label: 'Reading', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' },
  'read': { label: 'Read', color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' }
}

export function BookCard({ book, onEdit, onDelete, onStatusChange }: BookCardProps) {
  const [showMenu, setShowMenu] = useState(false)
  const status = statusConfig[book.status]

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
      className="bg-card rounded-2xl border shadow-sm overflow-hidden relative group"
    >
      <div className="absolute top-3 left-3 z-10">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <div className="absolute top-3 right-3 z-10">
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowMenu(!showMenu)}
            className="h-8 w-8 p-0 bg-card/80 hover:bg-card"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
          
          {showMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              onMouseLeave={() => setShowMenu(false)}
              className="absolute right-0 mt-1 w-32 bg-popover rounded-lg shadow-lg border py-1 z-20"
            >
              <button
                onClick={() => { onEdit(book); setShowMenu(false); }}
                className="flex items-center space-x-2 w-full px-3 py-1.5 text-sm text-popover-foreground hover:bg-accent"
              >
                <Edit className="h-3 w-3" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => { onDelete(book._id); setShowMenu(false); }}
                className="flex items-center space-x-2 w-full px-3 py-1.5 text-sm text-red-600 hover:bg-red-500/10"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <div className="aspect-[2/3] overflow-hidden">
        {book.coverImageURL ? (
          <img
            src={book.coverImageURL}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 flex items-center justify-center">
            <span className="text-4xl font-bold text-blue-600 dark:text-blue-400">📚</span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-foreground mb-1 line-clamp-2">{book.title}</h3>
        <p className="text-sm text-muted-foreground mb-2">by {book.author}</p>
        <p className="text-xs text-muted-foreground">{book.genre}</p>
        
        <div className="mt-3 flex space-x-1">
          {Object.entries(statusConfig).map(([statusKey, config]) => (
            <button
              key={statusKey}
              onClick={() => onStatusChange(book._id, statusKey as BookStatus)}
              className={`flex-1 py-1 px-2 rounded-lg text-xs font-medium transition-colors ${
                book.status === statusKey
                  ? config.color
                  : 'bg-secondary text-secondary-foreground hover:bg-accent'
              }`}
            >
              {config.label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
