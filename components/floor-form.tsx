'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { createFloor, updateFloor } from '@/app/actions/floors'
import type { Floor, FloorFormData } from '@/lib/types'
import { Loader2 } from 'lucide-react'

interface FloorFormProps {
  projectId: number
  floor?: Floor | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FloorForm({ projectId, floor, open, onOpenChange }: FloorFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<FloorFormData>({
    name: floor?.name || '',
    levelNumber: floor?.levelNumber ?? undefined,
    description: floor?.description || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) return

    setLoading(true)
    try {
      if (floor) {
        await updateFloor(floor.id, projectId, formData)
      } else {
        await createFloor(projectId, formData)
      }
      onOpenChange(false)
      router.refresh()
      // Reset form for new entries
      if (!floor) {
        setFormData({ name: '', levelNumber: undefined, description: '' })
      }
    } catch (error) {
      console.error('Error saving floor:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {floor ? 'Modifier l\'étage' : 'Nouvel étage'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nom de l&apos;étage *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: RDC, Étage 1, Sous-sol..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="levelNumber">Numéro de niveau</Label>
            <Input
              id="levelNumber"
              type="number"
              value={formData.levelNumber ?? ''}
              onChange={(e) => setFormData({ 
                ...formData, 
                levelNumber: e.target.value ? parseInt(e.target.value) : undefined 
              })}
              placeholder="0 pour RDC, -1 pour sous-sol..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Notes sur cet étage..."
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading || !formData.name.trim()}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {floor ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
