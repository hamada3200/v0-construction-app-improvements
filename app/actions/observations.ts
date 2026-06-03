'use server'

import { db } from '@/lib/db'
import { observations, floors, categories, photos } from '@/lib/db/schema'
import { eq, desc, and, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { ObservationFormData, Observation, Priority, Status } from '@/lib/types'

export async function getObservations(projectId: number) {
  const result = await db
    .select({
      observation: observations,
      floor: floors,
      category: categories,
    })
    .from(observations)
    .leftJoin(floors, eq(observations.floorId, floors.id))
    .leftJoin(categories, eq(observations.categoryId, categories.id))
    .where(eq(observations.projectId, projectId))
    .orderBy(desc(observations.createdAt))

  return result.map(r => ({
    ...r.observation,
    floor: r.floor,
    category: r.category,
  })) as Observation[]
}

export async function getObservation(id: number) {
  const result = await db
    .select({
      observation: observations,
      floor: floors,
      category: categories,
    })
    .from(observations)
    .leftJoin(floors, eq(observations.floorId, floors.id))
    .leftJoin(categories, eq(observations.categoryId, categories.id))
    .where(eq(observations.id, id))
    .limit(1)

  if (!result[0]) return null

  // Get photos for this observation
  const observationPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.observationId, id))
    .orderBy(asc(photos.createdAt))

  return {
    ...result[0].observation,
    floor: result[0].floor,
    category: result[0].category,
    photos: observationPhotos,
  } as Observation
}

export async function createObservation(projectId: number, data: ObservationFormData) {
  const result = await db
    .insert(observations)
    .values({
      projectId,
      title: data.title,
      description: data.description || null,
      floorId: data.floorId || null,
      categoryId: data.categoryId || null,
      priority: (data.priority || 'medium') as Priority,
      status: (data.status || 'open') as Status,
      companyResponsible: data.companyResponsible || null,
      locationDetails: data.locationDetails || null,
      gpsLatitude: data.gpsLatitude ? String(data.gpsLatitude) : null,
      gpsLongitude: data.gpsLongitude ? String(data.gpsLongitude) : null,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    })
    .returning()
  
  revalidatePath(`/projects/${projectId}`)
  return result[0]
}

export async function updateObservation(id: number, projectId: number, data: Partial<ObservationFormData>) {
  const updateData: Record<string, unknown> = {
    updatedAt: new Date(),
  }
  
  if (data.title !== undefined) updateData.title = data.title
  if (data.description !== undefined) updateData.description = data.description || null
  if (data.floorId !== undefined) updateData.floorId = data.floorId || null
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null
  if (data.priority !== undefined) updateData.priority = data.priority
  if (data.status !== undefined) {
    updateData.status = data.status
    if (data.status === 'resolved' || data.status === 'closed') {
      updateData.resolvedAt = new Date()
    }
  }
  if (data.companyResponsible !== undefined) updateData.companyResponsible = data.companyResponsible || null
  if (data.locationDetails !== undefined) updateData.locationDetails = data.locationDetails || null
  if (data.gpsLatitude !== undefined) updateData.gpsLatitude = data.gpsLatitude ? String(data.gpsLatitude) : null
  if (data.gpsLongitude !== undefined) updateData.gpsLongitude = data.gpsLongitude ? String(data.gpsLongitude) : null
  if (data.dueDate !== undefined) updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null

  const result = await db
    .update(observations)
    .set(updateData)
    .where(eq(observations.id, id))
    .returning()
  
  revalidatePath(`/projects/${projectId}`)
  revalidatePath(`/projects/${projectId}/observations/${id}`)
  return result[0]
}

export async function deleteObservation(id: number, projectId: number) {
  await db.delete(observations).where(eq(observations.id, id))
  revalidatePath(`/projects/${projectId}`)
}

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.name))
}
