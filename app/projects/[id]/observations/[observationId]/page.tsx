import { notFound } from 'next/navigation'
import { getObservation } from '@/app/actions/observations'
import { getFloors } from '@/app/actions/floors'
import { getCategories } from '@/app/actions/observations'
import { getProject } from '@/app/actions/projects'
import { ObservationDetailClient } from './observation-detail-client'

interface ObservationPageProps {
  params: Promise<{ id: string; observationId: string }>
}

export default async function ObservationPage({ params }: ObservationPageProps) {
  const { id, observationId } = await params
  const projectId = parseInt(id)
  const obsId = parseInt(observationId)
  
  if (isNaN(projectId) || isNaN(obsId)) {
    notFound()
  }

  const [project, observation, floors, categories] = await Promise.all([
    getProject(projectId),
    getObservation(obsId),
    getFloors(projectId),
    getCategories(),
  ])

  if (!project || !observation) {
    notFound()
  }

  return (
    <ObservationDetailClient
      project={project}
      observation={observation}
      floors={floors}
      categories={categories}
    />
  )
}
