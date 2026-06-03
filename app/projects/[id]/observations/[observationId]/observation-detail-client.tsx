'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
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
import { ObservationForm } from '@/components/observation-form'
import { PhotoGallery } from '@/components/photo-gallery'
import { deleteObservation, updateObservation } from '@/app/actions/observations'
import type { Project, Observation, Floor, Category, Priority, Status } from '@/lib/types'
import { 
  ArrowLeft,
  Pencil,
  Trash2,
  Building2,
  MapPin,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  ExternalLink
} from 'lucide-react'

interface ObservationDetailClientProps {
  project: Project
  observation: Observation
  floors: Floor[]
  categories: Category[]
}

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  critical: { label: 'Critique', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' },
  high: { label: 'Haute', className: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200' },
  medium: { label: 'Moyenne', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
  low: { label: 'Basse', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
}

const statusConfig: Record<Status, { label: string; icon: React.ElementType; className: string }> = {
  open: { label: 'Ouvert', icon: AlertCircle, className: 'text-red-600' },
  in_progress: { label: 'En cours', icon: Clock, className: 'text-amber-600' },
  resolved: { label: 'Résolu', icon: CheckCircle2, className: 'text-green-600' },
  closed: { label: 'Clôturé', icon: CheckCircle2, className: 'text-muted-foreground' },
}

export function ObservationDetailClient({ 
  project, 
  observation, 
  floors, 
  categories 
}: ObservationDetailClientProps) {
  const router = useRouter()
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const priority = priorityConfig[observation.priority]
  const status = statusConfig[observation.status]
  const StatusIcon = status.icon

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteObservation(observation.id, project.id)
      router.push(`/projects/${project.id}`)
    } catch (error) {
      console.error('Error deleting observation:', error)
    } finally {
      setDeleting(false)
    }
  }

  const handleStatusChange = async (newStatus: Status) => {
    setUpdatingStatus(true)
    try {
      await updateObservation(observation.id, project.id, { status: newStatus })
      router.refresh()
    } catch (error) {
      console.error('Error updating status:', error)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const openGoogleMaps = () => {
    if (observation.gpsLatitude && observation.gpsLongitude) {
      window.open(
        `https://www.google.com/maps?q=${observation.gpsLatitude},${observation.gpsLongitude}`,
        '_blank'
      )
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link href={`/projects/${project.id}`}>
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour au projet
          </Button>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <Badge className={priority.className}>{priority.label}</Badge>
              {observation.category && (
                <Badge 
                  variant="outline"
                  style={{ 
                    borderColor: observation.category.color || '#6B7280',
                    color: observation.category.color || '#6B7280',
                  }}
                >
                  {observation.category.name}
                </Badge>
              )}
              <div className={`flex items-center gap-1 ${status.className}`}>
                <StatusIcon className="h-4 w-4" />
                <span className="font-medium">{status.label}</span>
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold">{observation.title}</h1>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowEdit(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Modifier
            </Button>
            <Button variant="destructive" onClick={() => setShowDelete(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Supprimer
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {observation.description && (
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap">{observation.description}</p>
              </CardContent>
            </Card>
          )}

          {/* Photos */}
          <Card>
            <CardHeader>
              <CardTitle>Photos</CardTitle>
            </CardHeader>
            <CardContent>
              <PhotoGallery
                photos={observation.photos || []}
                observationId={observation.id}
                projectId={project.id}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {observation.status === 'open' && (
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => handleStatusChange('in_progress')}
                  disabled={updatingStatus}
                >
                  <Clock className="mr-2 h-4 w-4" />
                  Marquer en cours
                </Button>
              )}
              {(observation.status === 'open' || observation.status === 'in_progress') && (
                <Button 
                  className="w-full"
                  onClick={() => handleStatusChange('resolved')}
                  disabled={updatingStatus}
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Marquer résolu
                </Button>
              )}
              {observation.status === 'resolved' && (
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => handleStatusChange('closed')}
                  disabled={updatingStatus}
                >
                  Clôturer
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Details */}
          <Card>
            <CardHeader>
              <CardTitle>Détails</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {observation.floor && (
                <div className="flex items-center gap-2 text-sm">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>{observation.floor.name}</span>
                </div>
              )}
              {observation.locationDetails && (
                <div className="flex items-start gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>{observation.locationDetails}</span>
                </div>
              )}
              {observation.gpsLatitude && observation.gpsLongitude && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={openGoogleMaps}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Voir sur Google Maps
                </Button>
              )}
              {observation.companyResponsible && (
                <div>
                  <p className="text-sm text-muted-foreground">Entreprise responsable</p>
                  <p className="font-medium">{observation.companyResponsible}</p>
                </div>
              )}
              {observation.dueDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Échéance: {new Date(observation.dueDate).toLocaleDateString('fr-FR')}</span>
                </div>
              )}
              
              <Separator />
              
              <div className="text-xs text-muted-foreground space-y-1">
                <p>Créé le {new Date(observation.createdAt).toLocaleString('fr-FR')}</p>
                {observation.resolvedAt && (
                  <p>Résolu le {new Date(observation.resolvedAt).toLocaleString('fr-FR')}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      <ObservationForm
        projectId={project.id}
        floors={floors}
        categories={categories}
        observation={observation}
        open={showEdit}
        onOpenChange={setShowEdit}
      />

      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer l&apos;observation ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L&apos;observation et toutes ses photos
              seront supprimées définitivement.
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
