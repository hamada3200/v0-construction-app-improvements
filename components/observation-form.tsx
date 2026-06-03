'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { createObservation, updateObservation } from '@/app/actions/observations'
import type { Observation, Floor, Category, ObservationFormData, Priority, Status } from '@/lib/types'
import { Loader2, MapPin } from 'lucide-react'

interface ObservationFormProps {
  projectId: number
  floors: Floor[]
  categories: Category[]
  observation?: Observation | null
  defaultFloorId?: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

const priorityOptions: { value: Priority; label: string; color: string }[] = [
  { value: 'critical', label: 'Critique', color: 'text-red-600' },
  { value: 'high', label: 'Haute', color: 'text-orange-600' },
  { value: 'medium', label: 'Moyenne', color: 'text-yellow-600' },
  { value: 'low', label: 'Basse', color: 'text-green-600' },
]

const statusOptions: { value: Status; label: string }[] = [
  { value: 'open', label: 'Ouvert' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'resolved', label: 'Résolu' },
  { value: 'closed', label: 'Clôturé' },
]

export function ObservationForm({
  projectId,
  floors,
  categories,
  observation,
  defaultFloorId,
  open,
  onOpenChange,
}: ObservationFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [gettingLocation, setGettingLocation] = useState(false)
  const [formData, setFormData] = useState<ObservationFormData>({
    title: observation?.title || '',
    description: observation?.description || '',
    floorId: observation?.floorId ?? defaultFloorId,
    categoryId: observation?.categoryId ?? undefined,
    priority: observation?.priority || 'medium',
    status: observation?.status || 'open',
    companyResponsible: observation?.companyResponsible || '',
    locationDetails: observation?.locationDetails || '',
    gpsLatitude: observation?.gpsLatitude ?? undefined,
    gpsLongitude: observation?.gpsLongitude ?? undefined,
    dueDate: observation?.dueDate 
      ? new Date(observation.dueDate).toISOString().split('T')[0] 
      : '',
  })

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('La géolocalisation n\'est pas supportée par votre navigateur')
      return
    }

    setGettingLocation(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData({
          ...formData,
          gpsLatitude: position.coords.latitude,
          gpsLongitude: position.coords.longitude,
        })
        setGettingLocation(false)
      },
      (error) => {
        console.error('Geolocation error:', error)
        alert('Impossible d\'obtenir votre position')
        setGettingLocation(false)
      }
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title.trim()) return

    setLoading(true)
    try {
      if (observation) {
        await updateObservation(observation.id, projectId, formData)
      } else {
        await createObservation(projectId, formData)
      }
      onOpenChange(false)
      router.refresh()
      // Reset form for new entries
      if (!observation) {
        setFormData({
          title: '',
          description: '',
          floorId: defaultFloorId,
          categoryId: undefined,
          priority: 'medium',
          status: 'open',
          companyResponsible: '',
          locationDetails: '',
          gpsLatitude: undefined,
          gpsLongitude: undefined,
          dueDate: '',
        })
      }
    } catch (error) {
      console.error('Error saving observation:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {observation ? 'Modifier l\'observation' : 'Nouvelle observation'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Titre *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Fissure dans le mur porteur"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Détails de l'observation..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Étage</Label>
              <Select
                value={formData.floorId?.toString() || 'none'}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  floorId: value === 'none' ? undefined : parseInt(value) 
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Non spécifié</SelectItem>
                  {floors.map((floor) => (
                    <SelectItem key={floor.id} value={floor.id.toString()}>
                      {floor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Catégorie</Label>
              <Select
                value={formData.categoryId?.toString() || 'none'}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  categoryId: value === 'none' ? undefined : parseInt(value) 
                })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Non catégorisé</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id.toString()}>
                      <span className="flex items-center gap-2">
                        <span 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: cat.color || '#6B7280' }}
                        />
                        {cat.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Priorité</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  priority: value as Priority 
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priorityOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className={opt.color}>{opt.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Statut</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  status: value as Status 
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyResponsible">Entreprise responsable</Label>
            <Input
              id="companyResponsible"
              value={formData.companyResponsible}
              onChange={(e) => setFormData({ ...formData, companyResponsible: e.target.value })}
              placeholder="Nom de l'entreprise"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="locationDetails">Localisation précise</Label>
            <Input
              id="locationDetails"
              value={formData.locationDetails}
              onChange={(e) => setFormData({ ...formData, locationDetails: e.target.value })}
              placeholder="Ex: Mur nord, près de la fenêtre"
            />
          </div>

          <div className="space-y-2">
            <Label>Position GPS</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                step="any"
                value={formData.gpsLatitude ?? ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  gpsLatitude: e.target.value ? parseFloat(e.target.value) : undefined 
                })}
                placeholder="Latitude"
                className="flex-1"
              />
              <Input
                type="number"
                step="any"
                value={formData.gpsLongitude ?? ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  gpsLongitude: e.target.value ? parseFloat(e.target.value) : undefined 
                })}
                placeholder="Longitude"
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleGetLocation}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MapPin className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Date d&apos;échéance</Label>
            <Input
              id="dueDate"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading || !formData.title.trim()}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {observation ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
