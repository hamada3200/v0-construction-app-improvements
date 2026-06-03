import { notFound } from 'next/navigation'
import { getProject, getProjectStats } from '@/app/actions/projects'
import { getFloors } from '@/app/actions/floors'
import { getObservations, getCategories } from '@/app/actions/observations'
import { ReportPageClient } from './report-page-client'

interface ReportPageProps {
  params: Promise<{ id: string }>
}

export default async function ReportPage({ params }: ReportPageProps) {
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
    <ReportPageClient
      project={project}
      floors={floors}
      observations={observations}
      categories={categories}
      stats={stats}
    />
  )
}
