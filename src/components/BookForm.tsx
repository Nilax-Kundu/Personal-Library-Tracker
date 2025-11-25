import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Book, BookStatus } from '../types'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { Button } from './ui/Button'
import { UploadCloud } from 'lucide-react'

interface BookFormData {
  title: string
  author: string
  genre: string
  status: BookStatus
  coverImage?: File | string
}

interface BookFormProps {
  book?: Book
  onSubmit: (data: BookFormData) => Promise<void>
  onCancel: () => void
  isSubmitting: boolean
}

const statusOptions = [
  { value: 'to-read', label: 'To Read' },
  { value: 'reading', label: 'Currently Reading' },
  { value: 'read', label: 'Finished' }
]

const genreOptions = [
  { value: 'Fiction', label: 'Fiction' },
  { value: 'Non-Fiction', label: 'Non-Fiction' },
  { value: 'Mystery', label: 'Mystery' },
  { value: 'Romance', label: 'Romance' },
  { value: 'Sci-Fi', label: 'Science Fiction' },
  { value: 'Fantasy', label: 'Fantasy' },
  { value: 'Biography', label: 'Biography' },
  { value: 'History', label: 'History' },
  { value: 'Self-Help', label: 'Self-Help' },
  { value: 'Business', label: 'Business' },
  { value: 'Memoir', label: 'Memoir' },
  { value: 'Other', label: 'Other' }
]

export function BookForm({ book, onSubmit, onCancel, isSubmitting }: BookFormProps) {
  const [imagePreview, setImagePreview] = useState<string | null>(book?.coverImageURL || null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm<BookFormData>({
    defaultValues: book ? {
      title: book.title,
      author: book.author,
      genre: book.genre,
      status: book.status,
    } : {
      status: 'to-read'
    }
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setValue('coverImage', file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <Input
          label="Title"
          {...register('title', { required: 'Title is required' })}
          error={errors.title?.message}
          placeholder="Enter book title"
        />

        <Input
          label="Author"
          {...register('author', { required: 'Author is required' })}
          error={errors.author?.message}
          placeholder="Enter author name"
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Genre"
            options={genreOptions}
            {...register('genre', { required: 'Genre is required' })}
            error={errors.genre?.message}
          />

          <Select
            label="Status"
            options={statusOptions}
            {...register('status', { required: 'Status is required' })}
            error={errors.status?.message}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            Cover Image
          </label>
          <div className="mt-2 flex justify-center rounded-lg border border-dashed border-input px-6 py-10">
            <div className="text-center">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="mx-auto h-32 w-auto rounded-md" />
              ) : (
                <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
              )}
              <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                <label
                  htmlFor="file-upload"
                  className="relative cursor-pointer rounded-md bg-background font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80"
                >
                  <span>Upload a file</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleImageChange} accept="image/*" />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">PNG, JPG, GIF up to 5MB</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-3 pt-4">
        <Button
          type="submit"
          className="flex-1"
          isLoading={isSubmitting}
        >
          {book ? 'Update Book' : 'Add Book'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
