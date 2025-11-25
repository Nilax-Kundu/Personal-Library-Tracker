export interface User {
  _id: string
  username: string
  email: string
  avatar?: string
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  _id: string
  title: string
  author: string
  genre: string
  status: BookStatus
  coverImageURL?: string
  createdAt: string
  updatedAt: string
  userId: string
}

export type BookStatus = 'to-read' | 'reading' | 'read'

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  isLoading: boolean
}
