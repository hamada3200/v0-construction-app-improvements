'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { ProjectStats } from '@/lib/types'
import { 
  AlertCircle, 
  Clock, 
  CheckCircle2,
  AlertTriangle
} from 'lucide-react'

interface StatsCardsProps {
  stats: ProjectStats
}

export function StatsCards({ stats }: StatsCardsProps) {
  const resolvedPercentage = stats.totalObservations > 0
    ? Math.round((stats.resolvedObservations / stats.totalObservations) * 100)
    : 0

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalObservations}</div>
          <p className="text-xs text-muted-foreground mt-1">observations</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            Ouvertes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-red-600">{stats.openObservations}</div>
          <p className="text-xs text-muted-foreground mt-1">à traiter</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" />
            En cours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-amber-600">{stats.inProgressObservations}</div>
          <p className="text-xs text-muted-foreground mt-1">en traitement</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            Résolues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.resolvedObservations}</div>
          <Progress value={resolvedPercentage} className="mt-2 h-2" />
          <p className="text-xs text-muted-foreground mt-1">{resolvedPercentage}% du total</p>
        </CardContent>
      </Card>
    </div>
  )
}

export function PriorityBreakdown({ stats }: StatsCardsProps) {
  const priorities = [
    { label: 'Critique', count: stats.criticalCount, color: 'bg-red-500' },
    { label: 'Haute', count: stats.highCount, color: 'bg-orange-500' },
    { label: 'Moyenne', count: stats.mediumCount, color: 'bg-yellow-500' },
    { label: 'Basse', count: stats.lowCount, color: 'bg-green-500' },
  ]

  const total = priorities.reduce((sum, p) => sum + p.count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          Par priorité
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {priorities.map((priority) => (
          <div key={priority.label} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{priority.label}</span>
              <span className="font-medium">{priority.count}</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full ${priority.color} transition-all`}
                style={{ 
                  width: total > 0 ? `${(priority.count / total) * 100}%` : '0%' 
                }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function CategoryBreakdown({ stats }: StatsCardsProps) {
  if (stats.byCategory.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Par catégorie</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Aucune donnée</p>
        </CardContent>
      </Card>
    )
  }

  const total = stats.byCategory.reduce((sum, c) => sum + c.count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Par catégorie</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {stats.byCategory.map((category) => (
          <div key={category.category} className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full shrink-0"
              style={{ backgroundColor: category.color }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-sm">
                <span className="truncate">{category.category}</span>
                <span className="font-medium ml-2">{category.count}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden mt-1">
                <div
                  className="h-full transition-all"
                  style={{ 
                    width: total > 0 ? `${(category.count / total) * 100}%` : '0%',
                    backgroundColor: category.color,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function FloorBreakdown({ stats }: StatsCardsProps) {
  if (stats.byFloor.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Par étage</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Aucune donnée</p>
        </CardContent>
      </Card>
    )
  }

  const total = stats.byFloor.reduce((sum, f) => sum + f.count, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Par étage</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {stats.byFloor.map((floor) => (
          <div key={floor.floor} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{floor.floor}</span>
              <span className="font-medium">{floor.count}</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ 
                  width: total > 0 ? `${(floor.count / total) * 100}%` : '0%' 
                }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
