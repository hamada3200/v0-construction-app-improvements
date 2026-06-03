'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ProjectsList } from '@/components/projects-list'
import { ProjectForm } from '@/components/project-form'
import type { Project } from '@/lib/types'
import { Plus } from 'lucide-react'

interface ProjectsPageClientProps {
  projects: Project[]
}

export function ProjectsPageClient({ projects }: ProjectsPageClientProps) {
  const [showCreate, setShowCreate] = useState(false)

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Projets</h1>
          <p className="text-muted-foreground mt-1">
            {projects.length} projet{projects.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nouveau projet
        </Button>
      </div>

      <ProjectsList projects={projects} />
      <ProjectForm open={showCreate} onOpenChange={setShowCreate} />
    </div>
  )
}
