'use client'

import { useState, useRef } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { addPhoto, deletePhoto } from '@/app/actions/photos'
import type { Photo, PhotoType } from '@/lib/types'
import { 
  Camera, 
  Upload, 
  Trash2, 
  Loader2,
  X,
  ZoomIn,
  ArrowLeft,
  ArrowRight
} from 'lucide-react'
import { useRouter } from 'next/navigation'

interface PhotoGalleryProps {
  photos: Photo[]
  observationId: number
  projectId: number
  canEdit?: boolean
}

export function PhotoGallery({ photos, observationId, projectId, canEdit = true }: PhotoGalleryProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [photoType, setPhotoType] = useState<PhotoType>('before')
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)
  const [photoToDelete, setPhotoToDelete] = useState<Photo | null>(null)
  const [deleting, setDeleting] = useState(false)

  const beforePhotos = photos.filter(p => p.photoType === 'before')
  const afterPhotos = photos.filter(p => p.photoType === 'after')

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      // Upload to blob storage
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const { url, pathname } = await response.json()

      // Save to database
      await addPhoto(observationId, projectId, url, pathname, photoType)
      router.refresh()
    } catch (error) {
      console.error('Error uploading photo:', error)
      alert('Erreur lors du téléchargement de la photo')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDelete = async () => {
    if (!photoToDelete) return

    setDeleting(true)
    try {
      await deletePhoto(photoToDelete.id, projectId)
      router.refresh()
      setPhotoToDelete(null)
      if (selectedPhoto?.id === photoToDelete.id) {
        setSelectedPhoto(null)
      }
    } catch (error) {
      console.error('Error deleting photo:', error)
    } finally {
      setDeleting(false)
    }
  }

  const handleUploadClick = (type: PhotoType) => {
    setPhotoType(type)
    fileInputRef.current?.click()
  }

  const allPhotos = [...beforePhotos, ...afterPhotos]
  const currentIndex = selectedPhoto ? allPhotos.findIndex(p => p.id === selectedPhoto.id) : -1

  const navigatePhoto = (direction: 'prev' | 'next') => {
    if (currentIndex === -1) return
    const newIndex = direction === 'prev' 
      ? (currentIndex - 1 + allPhotos.length) % allPhotos.length
      : (currentIndex + 1) % allPhotos.length
    setSelectedPhoto(allPhotos[newIndex])
  }

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        capture="environment"
      />

      {/* Before Photos */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium">Photos avant intervention</h4>
          {canEdit && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleUploadClick('before')}
              disabled={uploading}
            >
              {uploading && photoType === 'before' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Camera className="mr-2 h-4 w-4" />
              )}
              Ajouter
            </Button>
          )}
        </div>
        {beforePhotos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {beforePhotos.map((photo) => (
              <PhotoThumbnail
                key={photo.id}
                photo={photo}
                onClick={() => setSelectedPhoto(photo)}
                onDelete={canEdit ? () => setPhotoToDelete(photo) : undefined}
              />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">Aucune photo avant</p>
          </Card>
        )}
      </div>

      {/* After Photos */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-medium">Photos après intervention</h4>
          {canEdit && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleUploadClick('after')}
              disabled={uploading}
            >
              {uploading && photoType === 'after' ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Camera className="mr-2 h-4 w-4" />
              )}
              Ajouter
            </Button>
          )}
        </div>
        {afterPhotos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {afterPhotos.map((photo) => (
              <PhotoThumbnail
                key={photo.id}
                photo={photo}
                onClick={() => setSelectedPhoto(photo)}
                onDelete={canEdit ? () => setPhotoToDelete(photo) : undefined}
              />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">Aucune photo après</p>
          </Card>
        )}
      </div>

      {/* Lightbox */}
      <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="flex items-center justify-between">
              <span>
                {selectedPhoto?.photoType === 'before' ? 'Photo avant' : 'Photo après'}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedPhoto(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="relative aspect-video bg-black">
            {selectedPhoto && (
              <Image
                src={selectedPhoto.url}
                alt={selectedPhoto.caption || 'Photo'}
                fill
                className="object-contain"
              />
            )}
            {allPhotos.length > 1 && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                  onClick={() => navigatePhoto('prev')}
                >
                  <ArrowLeft className="h-6 w-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white"
                  onClick={() => navigatePhoto('next')}
                >
                  <ArrowRight className="h-6 w-6" />
                </Button>
              </>
            )}
          </div>
          {selectedPhoto?.caption && (
            <p className="p-4 pt-2 text-sm text-muted-foreground">
              {selectedPhoto.caption}
            </p>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!photoToDelete} onOpenChange={() => setPhotoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer la photo ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

interface PhotoThumbnailProps {
  photo: Photo
  onClick: () => void
  onDelete?: () => void
}

function PhotoThumbnail({ photo, onClick, onDelete }: PhotoThumbnailProps) {
  return (
    <div className="relative group aspect-square rounded-lg overflow-hidden bg-muted">
      <Image
        src={photo.url}
        alt={photo.caption || 'Photo'}
        fill
        className="object-cover cursor-pointer"
        onClick={onClick}
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 hover:bg-black/70 text-white"
        onClick={onClick}
      >
        <ZoomIn className="h-4 w-4" />
      </Button>
      {onDelete && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute bottom-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500/80 hover:bg-red-600 text-white"
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
