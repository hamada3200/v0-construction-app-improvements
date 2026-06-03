'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import type { Project, Floor, Observation, Category, ProjectStats, ReportOrganization } from '@/lib/types'
import { 
  ArrowLeft,
  FileText,
  Download,
  Loader2,
  Layers,
  Tags
} from 'lucide-react'
import { generatePDF } from '@/lib/pdf-generator'

interface ReportPageClientProps {
  project: Project
  floors: Floor[]
  observations: Observation[]
  categories: Category[]
  stats: ProjectStats
}

export function ReportPageClient({ 
  project, 
  floors, 
  observations, 
  categories,
  stats 
}: ReportPageClientProps) {
  const [generating, setGenerating] = useState(false)
  const [organizationMode, setOrganizationMode] = useState<ReportOrganization>('by_floor')
  const [includeResolved, setIncludeResolved] = useState(true)
  const [includePhotos, setIncludePhotos] = useState(true)

  const handleGeneratePDF = async () => {
    setGenerating(true)
    try {
      await generatePDF({
        project,
        floors,
        observations,
        categories,
        stats,
        options: {
          organizationMode,
          includeResolved,
          includePhotos,
        },
      })
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Erreur lors de la génération du PDF')
    } finally {
      setGenerating(false)
    }
  }

  const filteredObservations = includeResolved 
    ? observations 
    : observations.filter(o => o.status !== 'resolved' && o.status !== 'closed')

  return (
    <div className="max-w-3xl mx-auto">
      <Link href={`/projects/${project.id}`}>
        <Button variant="ghost" size="sm" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour au projet
        </Button>
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          <FileText className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Générer un rapport</h1>
          <p className="text-muted-foreground">{project.name}</p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* Report Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Aperçu du rapport</CardTitle>
            <CardDescription>
              Ce rapport contiendra {filteredObservations.length} observation{filteredObservations.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 rounded-lg bg-muted">
                <div className="text-2xl font-bold">{stats.totalObservations}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>
              <div className="p-3 rounded-lg bg-red-100 dark:bg-red-900/30">
                <div className="text-2xl font-bold text-red-600">{stats.openObservations}</div>
                <div className="text-xs text-muted-foreground">Ouvertes</div>
              </div>
              <div className="p-3 rounded-lg bg-amber-100 dark:bg-amber-900/30">
                <div className="text-2xl font-bold text-amber-600">{stats.inProgressObservations}</div>
                <div className="text-xs text-muted-foreground">En cours</div>
              </div>
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/30">
                <div className="text-2xl font-bold text-green-600">{stats.resolvedObservations}</div>
                <div className="text-xs text-muted-foreground">Résolues</div>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                {stats.criticalCount} critique{stats.criticalCount !== 1 ? 's' : ''}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <span className="w-2 h-2 rounded-full bg-orange-500" />
                {stats.highCount} haute{stats.highCount !== 1 ? 's' : ''}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <span className="w-2 h-2 rounded-full bg-yellow-500" />
                {stats.mediumCount} moyenne{stats.mediumCount !== 1 ? 's' : ''}
              </Badge>
              <Badge variant="outline" className="gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                {stats.lowCount} basse{stats.lowCount !== 1 ? 's' : ''}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Options */}
        <Card>
          <CardHeader>
            <CardTitle>Options du rapport</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label>Organisation des observations</Label>
              <Select
                value={organizationMode}
                onValueChange={(value) => setOrganizationMode(value as ReportOrganization)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="by_floor">
                    <span className="flex items-center gap-2">
                      <Layers className="h-4 w-4" />
                      Par étage
                    </span>
                  </SelectItem>
                  <SelectItem value="by_category">
                    <span className="flex items-center gap-2">
                      <Tags className="h-4 w-4" />
                      Par catégorie
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {organizationMode === 'by_floor' 
                  ? 'Les observations seront groupées par étage'
                  : 'Les observations seront groupées par catégorie (Électricité, Plomberie, etc.)'}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Inclure les observations résolues</Label>
                  <p className="text-xs text-muted-foreground">
                    Afficher également les observations déjà traitées
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={includeResolved}
                  onChange={(e) => setIncludeResolved(e.target.checked)}
                  className="h-4 w-4 rounded border-input"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Inclure les photos</Label>
                  <p className="text-xs text-muted-foreground">
                    Ajouter les photos avant/après dans le rapport
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={includePhotos}
                  onChange={(e) => setIncludePhotos(e.target.checked)}
                  className="h-4 w-4 rounded border-input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Generate Button */}
        <Button 
          size="lg" 
          onClick={handleGeneratePDF}
          disabled={generating || filteredObservations.length === 0}
          className="w-full"
        >
          {generating ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Génération en cours...
            </>
          ) : (
            <>
              <Download className="mr-2 h-5 w-5" />
              Télécharger le rapport PDF
            </>
          )}
        </Button>

        {filteredObservations.length === 0 && (
          <p className="text-sm text-center text-muted-foreground">
            Aucune observation à inclure dans le rapport.
          </p>
        )}
      </div>
    </div>
  )
}
