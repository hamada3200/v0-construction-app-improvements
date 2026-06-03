import { notFound } from 'next/navigation'
import { getProject, getProjectStats } from '@/app/actions/projects'
import { getFloors } from '@/app/actions/floors'
import { getObservations, getCategories } from '@/app/actions/observations'
import { ProjectDetailClient } from './project-detail-client'

interface ProjectPageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params
  const projectId = parseInt(id)
  
  if (isNaN(projectId)) {
    notFound()
  }

  const [project, floors, observations, categories, stats] = await Promise.all([
    getProject(projectId),
    getFloors(projectId),
    getObservations(projectId),
    getCategories(),
    getProjectStats(projectId),
  ])

  if (!project) {
    notFound()
  }

  return (
    <ProjectDetailClient
      project={project}
      floors={floors}
      observations={observations}
      categories={categories}
      stats={stats}
    />
  )
}
