import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api'
import { Book, BookStatus } from '../types'
import toast from 'react-hot-toast'

// Type for the book data from the form
type BookFormData = Omit<Book, '_id' | 'dateAdded' | 'userId' | 'createdAt' | 'updatedAt'> & { coverImage?: File }

// ===== API Functions =====

const fetchBooks = async (filters: { status?: BookStatus | 'all', query?: string }): Promise<Book[]> => {
  const params = new URLSearchParams()
  if (filters.status && filters.status !== 'all') {
    params.append('status', filters.status)
  }
  if (filters.query) {
    params.append('q', filters.query)
  }
  const { data } = await api.get(`/books/search?${params.toString()}`)
  return data.data.books
}

const addBook = async (bookData: BookFormData): Promise<Book> => {
  const formData = new FormData()
  
  Object.entries(bookData).forEach(([key, value]) => {
    if (key === 'coverImage' && value instanceof File) {
      formData.append(key, value)
    } else if (value !== undefined && value !== null) {
      formData.append(key, String(value))
    }
  })

  const { data } = await api.post('/books', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return data.data.book
}

const updateBook = async ({ id, bookData }: { id: string, bookData: Partial<BookFormData> }): Promise<Book> => {
  const formData = new FormData()

  Object.entries(bookData).forEach(([key, value]) => {
    if (key === 'coverImage' && value instanceof File) {
      formData.append(key, value)
    } else if (value !== undefined && value !== null) {
      formData.append(key, String(value))
    }
  })

  const { data } = await api.put(`/books/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return data.data.book
}

const deleteBook = async (id: string): Promise<void> => {
  await api.delete(`/books/${id}`)
}

const fetchStats = async (): Promise<any> => {
    const { data } = await api.get('/books/stats');
    return data.data;
}


// ===== React Query Hooks =====

export function useBooks(filters: { status?: BookStatus | 'all', query?: string }) {
  return useQuery<Book[], Error>({
    queryKey: ['books', filters],
    queryFn: () => fetchBooks(filters),
  })
}

export function useBookStats() {
    return useQuery<any, Error>({
        queryKey: ['bookStats'],
        queryFn: fetchStats
    });
}

export function useAddBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: addBook,
    onSuccess: () => {
      toast.success('Book added successfully!')
      queryClient.invalidateQueries({ queryKey: ['books'] })
      queryClient.invalidateQueries({ queryKey: ['bookStats'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add book')
    },
  })
}

export function useUpdateBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: updateBook,
    onSuccess: () => {
      toast.success('Book updated successfully!')
      queryClient.invalidateQueries({ queryKey: ['books'] })
      queryClient.invalidateQueries({ queryKey: ['bookStats'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update book')
    },
  })
}

export function useDeleteBook() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteBook,
    onSuccess: () => {
      toast.success('Book deleted successfully!')
      queryClient.invalidateQueries({ queryKey: ['books'] })
      queryClient.invalidateQueries({ queryKey: ['bookStats'] })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete book')
    },
  })
}
