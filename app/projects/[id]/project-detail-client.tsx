'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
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
import { ProjectForm } from '@/components/project-form'
import { FloorForm } from '@/components/floor-form'
import { ObservationForm } from '@/components/observation-form'
import { ObservationsList } from '@/components/observations-list'
import { StatsCards, PriorityBreakdown, CategoryBreakdown, FloorBreakdown } from '@/components/stats-cards'
import { deleteProject } from '@/app/actions/projects'
import { deleteFloor } from '@/app/actions/floors'
import type { Project, Floor, Observation, Category, ProjectStats, ProjectStatus } from '@/lib/types'
import { 
  ArrowLeft,
  Building2,
  MapPin,
  Calendar,
  User,
  Pencil,
  MoreVertical,
  Trash2,
  Plus,
  FileText,
  Layers,
  ClipboardList,
  BarChart3
} from 'lucide-react'

interface ProjectDetailClientProps {
  project: Project
  floors: Floor[]
  observations: Observation[]
  categories: Category[]
  stats: ProjectStats
}

const statusConfig: Record<ProjectStatus, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  planning: { label: 'Planification', variant: 'outline' },
  in_progress: { label: 'En cours', variant: 'default' },
  on_hold: { label: 'En pause', variant: 'secondary' },
  completed: { label: 'Terminé', variant: 'outline' },
}

export function ProjectDetailClient({ 
  project, 
  floors, 
  observations, 
  categories,
  stats 
}: ProjectDetailClientProps) {
  const router = useRouter()
  const [showEditProject, setShowEditProject] = useState(false)
  const [showDeleteProject, setShowDeleteProject] = useState(false)
  const [showAddFloor, setShowAddFloor] = useState(false)
  const [editingFloor, setEditingFloor] = useState<Floor | null>(null)
  const [deletingFloor, setDeletingFloor] = useState<Floor | null>(null)
  const [showAddObservation, setShowAddObservation] = useState(false)
  const [selectedFloorId, setSelectedFloorId] = useState<number | undefined>()
  const [deleting, setDeleting] = useState(false)

  const status = statusConfig[project.status as ProjectStatus] || statusConfig.in_progress

  const handleDeleteProject = async () => {
    setDeleting(true)
    try {
      await deleteProject(project.id)
      router.push('/projects')
    } catch (error) {
      console.error('Error deleting project:', error)
    } finally {
      setDeleting(false)
    }
  }

  const handleDeleteFloor = async () => {
    if (!deletingFloor) return
    setDeleting(true)
    try {
      await deleteFloor(deletingFloor.id, project.id)
      router.refresh()
    } catch (error) {
      console.error('Error deleting floor:', error)
    } finally {
      setDeleting(false)
      setDeletingFloor(null)
    }
  }

  const handleAddObservationForFloor = (floorId?: number) => {
    setSelectedFloorId(floorId)
    setShowAddObservation(true)
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link href="/projects">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour aux projets
          </Button>
        </Link>

        <div className="flex flex-col md:flex-row md:items-start gap-6">
          {/* Project Image */}
          <div className="w-full md:w-48 h-32 md:h-32 rounded-lg overflow-hidden bg-muted shrink-0">
            {project.imageUrl ? (
              <Image
                src={project.imageUrl}
                alt={project.name}
                width={192}
                height={128}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Building2 className="h-12 w-12 text-muted-foreground/50" />
              </div>
            )}
          </div>

          {/* Project Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl md:text-3xl font-bold">{project.name}</h1>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                {project.description && (
                  <p className="text-muted-foreground mb-4">{project.description}</p>
                )}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {project.address && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {project.address}
                    </span>
                  )}
                  {project.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(project.startDate).toLocaleDateString('fr-FR')}
                    </span>
                  )}
                  {project.clientName && (
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      {project.clientName}
                    </span>
                  )}
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setShowEditProject(true)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Modifier
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={`/projects/${project.id}/report`}>
                      <FileText className="mr-2 h-4 w-4" />
                      Générer rapport
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setShowDeleteProject(true)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Tabs */}
      <Tabs defaultValue="observations" className="space-y-6">
        <TabsList>
          <TabsTrigger value="observations" className="gap-2">
            <ClipboardList className="h-4 w-4" />
            <span className="hidden sm:inline">Observations</span>
            <Badge variant="secondary" className="ml-1">{stats.totalObservations}</Badge>
          </TabsTrigger>
          <TabsTrigger value="floors" className="gap-2">
            <Layers className="h-4 w-4" />
            <span className="hidden sm:inline">Étages</span>
            <Badge variant="secondary" className="ml-1">{floors.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="stats" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Statistiques</span>
          </TabsTrigger>
        </TabsList>

        {/* Observations Tab */}
        <TabsContent value="observations" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Observations</h2>
            <Button onClick={() => handleAddObservationForFloor()}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvelle observation
            </Button>
          </div>
          <ObservationsList
            observations={observations}
            projectId={project.id}
            floors={floors}
            categories={categories}
          />
        </TabsContent>

        {/* Floors Tab */}
        <TabsContent value="floors" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Étages</h2>
            <Button onClick={() => setShowAddFloor(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Nouvel étage
            </Button>
          </div>

          {floors.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Layers className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium mb-2">Aucun étage</h3>
                <p className="text-muted-foreground mb-4">
                  Ajoutez des étages pour organiser vos observations.
                </p>
                <Button onClick={() => setShowAddFloor(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter un étage
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {floors.map((floor) => {
                const floorObservations = observations.filter(o => o.floorId === floor.id)
                const openCount = floorObservations.filter(o => o.status === 'open').length

                return (
                  <Card key={floor.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg">{floor.name}</CardTitle>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingFloor(floor)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleAddObservationForFloor(floor.id)}>
                              <Plus className="mr-2 h-4 w-4" />
                              Ajouter observation
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => setDeletingFloor(floor)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {floor.description && (
                        <p className="text-sm text-muted-foreground mb-3">{floor.description}</p>
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {floorObservations.length} observation{floorObservations.length !== 1 ? 's' : ''}
                        </span>
                        {openCount > 0 && (
                          <Badge variant="destructive">{openCount} ouverte{openCount !== 1 ? 's' : ''}</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* Stats Tab */}
        <TabsContent value="stats" className="space-y-6">
          <StatsCards stats={stats} />
          <div className="grid gap-6 md:grid-cols-3">
            <PriorityBreakdown stats={stats} />
            <CategoryBreakdown stats={stats} />
            <FloorBreakdown stats={stats} />
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <ProjectForm
        project={project}
        open={showEditProject}
        onOpenChange={setShowEditProject}
      />

      <FloorForm
        projectId={project.id}
        open={showAddFloor}
        onOpenChange={setShowAddFloor}
      />

      <FloorForm
        projectId={project.id}
        floor={editingFloor}
        open={!!editingFloor}
        onOpenChange={(open) => !open && setEditingFloor(null)}
      />

      <ObservationForm
        projectId={project.id}
        floors={floors}
        categories={categories}
        defaultFloorId={selectedFloorId}
        open={showAddObservation}
        onOpenChange={setShowAddObservation}
      />

      <AlertDialog open={showDeleteProject} onOpenChange={setShowDeleteProject}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer le projet ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Toutes les données du projet
              (étages, observations, photos) seront supprimées définitivement.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProject}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deletingFloor} onOpenChange={() => setDeletingFloor(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer l&apos;étage ?</AlertDialogTitle>
            <AlertDialogDescription>
              Les observations associées à cet étage ne seront pas supprimées
              mais ne seront plus liées à un étage.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFloor}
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
