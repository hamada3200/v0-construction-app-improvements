'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { ObservationForm } from './observation-form'
import { deleteObservation } from '@/app/actions/observations'
import type { Observation, Floor, Category, Priority, Status } from '@/lib/types'
import { 
  MoreVertical, 
  Pencil, 
  Trash2,
  MapPin,
  Calendar,
  Building2,
  AlertCircle,
  Clock,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react'

interface ObservationCardProps {
  observation: Observation
  projectId: number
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

export function ObservationCard({ observation, projectId, floors, categories }: ObservationCardProps) {
  const router = useRouter()
  const [showEdit, setShowEdit] = useState(false)
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const priority = priorityConfig[observation.priority]
  const status = statusConfig[observation.status]
  const StatusIcon = status.icon

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteObservation(observation.id, projectId)
      router.refresh()
    } catch (error) {
      console.error('Error deleting observation:', error)
    } finally {
      setDeleting(false)
      setShowDelete(false)
    }
  }

  const photoCount = observation.photos?.length || 0

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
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
                <div className={`flex items-center gap-1 text-sm ${status.className}`}>
                  <StatusIcon className="h-4 w-4" />
                  <span>{status.label}</span>
                </div>
              </div>

              <Link 
                href={`/projects/${projectId}/observations/${observation.id}`}
                className="block group"
              >
                <h4 className="font-medium group-hover:text-primary transition-colors line-clamp-1">
                  {observation.title}
                </h4>
                {observation.description && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {observation.description}
                  </p>
                )}
              </Link>

              <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground flex-wrap">
                {observation.floor && (
                  <span className="flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" />
                    {observation.floor.name}
                  </span>
                )}
                {observation.locationDetails && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="line-clamp-1">{observation.locationDetails}</span>
                  </span>
                )}
                {observation.dueDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(observation.dueDate).toLocaleDateString('fr-FR')}
                  </span>
                )}
                {photoCount > 0 && (
                  <span className="flex items-center gap-1">
                    <ImageIcon className="h-3.5 w-3.5" />
                    {photoCount} photo{photoCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {observation.companyResponsible && (
                <p className="text-sm text-muted-foreground mt-2">
                  Entreprise: {observation.companyResponsible}
                </p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowEdit(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setShowDelete(true)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      <ObservationForm
        projectId={projectId}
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
    </>
  )
}

interface ObservationsListProps {
  observations: Observation[]
  projectId: number
  floors: Floor[]
  categories: Category[]
}

export function ObservationsList({ observations, projectId, floors, categories }: ObservationsListProps) {
  if (observations.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-medium mb-2">Aucune observation</h3>
        <p className="text-muted-foreground">
          Créez votre première observation pour ce projet.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {observations.map((observation) => (
        <ObservationCard
          key={observation.id}
          observation={observation}
          projectId={projectId}
          floors={floors}
          categories={categories}
        />
      ))}
    </div>
  )
}
