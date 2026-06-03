'use server'

import { db } from '@/lib/db'
import { floors } from '@/lib/db/schema'
import { eq, asc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { FloorFormData } from '@/lib/types'

export async function getFloors(projectId: number) {
  const result = await db
    .select()
    .from(floors)
    .where(eq(floors.projectId, projectId))
    .orderBy(asc(floors.levelNumber))
  return result
}

export async function getFloor(id: number) {
  const result = await db
    .select()
    .from(floors)
    .where(eq(floors.id, id))
    .limit(1)
  return result[0] || null
}

export async function createFloor(projectId: number, data: FloorFormData) {
  const result = await db
    .insert(floors)
    .values({
      projectId,
      name: data.name,
      levelNumber: data.levelNumber ?? null,
      description: data.description || null,
    })
    .returning()
  
  revalidatePath(`/projects/${projectId}`)
  return result[0]
}

export async function updateFloor(id: number, projectId: number, data: Partial<FloorFormData>) {
  const updateData: Record<string, unknown> = {
    updatedAt: new Date(),
  }
  
  if (data.name !== undefined) updateData.name = data.name
  if (data.levelNumber !== undefined) updateData.levelNumber = data.levelNumber ?? null
  if (data.description !== undefined) updateData.description = data.description || null

  const result = await db
    .update(floors)
    .set(updateData)
    .where(eq(floors.id, id))
    .returning()
  
  revalidatePath(`/projects/${projectId}`)
  return result[0]
}

export async function deleteFloor(id: number, projectId: number) {
  await db.delete(floors).where(eq(floors.id, id))
  revalidatePath(`/projects/${projectId}`)
}
