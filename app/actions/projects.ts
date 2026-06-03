'use server'

import { db } from '@/lib/db'
import { projects, floors, observations, photos, categories } from '@/lib/db/schema'
import { eq, desc, count, sql } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import type { ProjectFormData, ProjectStats } from '@/lib/types'

export async function getProjects() {
  const result = await db
    .select()
    .from(projects)
    .orderBy(desc(projects.createdAt))
  return result
}

export async function getProject(id: number) {
  const result = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1)
  return result[0] || null
}

export async function createProject(data: ProjectFormData) {
  const result = await db
    .insert(projects)
    .values({
      name: data.name,
      description: data.description || null,
      address: data.address || null,
      clientName: data.clientName || null,
      architect: data.architect || null,
      controlBureau: data.controlBureau || null,
      startDate: data.startDate ? new Date(data.startDate) : null,
      status: data.status || 'in_progress',
    })
    .returning()
  
  revalidatePath('/')
  revalidatePath('/projects')
  return result[0]
}

export async function updateProject(id: number, data: Partial<ProjectFormData>) {
  const updateData: Record<string, unknown> = {
    updatedAt: new Date(),
  }
  
  if (data.name !== undefined) updateData.name = data.name
  if (data.description !== undefined) updateData.description = data.description || null
  if (data.address !== undefined) updateData.address = data.address || null
  if (data.clientName !== undefined) updateData.clientName = data.clientName || null
  if (data.architect !== undefined) updateData.architect = data.architect || null
  if (data.controlBureau !== undefined) updateData.controlBureau = data.controlBureau || null
  if (data.startDate !== undefined) updateData.startDate = data.startDate ? new Date(data.startDate) : null
  if (data.status !== undefined) updateData.status = data.status

  const result = await db
    .update(projects)
    .set(updateData)
    .where(eq(projects.id, id))
    .returning()
  
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/projects/${id}`)
  return result[0]
}

export async function updateProjectImage(id: number, imageUrl: string) {
  const result = await db
    .update(projects)
    .set({ imageUrl, updatedAt: new Date() })
    .where(eq(projects.id, id))
    .returning()
  
  revalidatePath('/')
  revalidatePath('/projects')
  revalidatePath(`/projects/${id}`)
  return result[0]
}

export async function deleteProject(id: number) {
  await db.delete(projects).where(eq(projects.id, id))
  revalidatePath('/')
  revalidatePath('/projects')
}

export async function getProjectStats(projectId: number): Promise<ProjectStats> {
  // Get observation counts by status
  const statusCounts = await db
    .select({
      status: observations.status,
      count: count(),
    })
    .from(observations)
    .where(eq(observations.projectId, projectId))
    .groupBy(observations.status)

  // Get observation counts by priority
  const priorityCounts = await db
    .select({
      priority: observations.priority,
      count: count(),
    })
    .from(observations)
    .where(eq(observations.projectId, projectId))
    .groupBy(observations.priority)

  // Get observation counts by category
  const categoryCounts = await db
    .select({
      category: categories.name,
      color: categories.color,
      count: count(),
    })
    .from(observations)
    .leftJoin(categories, eq(observations.categoryId, categories.id))
    .where(eq(observations.projectId, projectId))
    .groupBy(categories.name, categories.color)

  // Get observation counts by floor
  const floorCounts = await db
    .select({
      floor: floors.name,
      count: count(),
    })
    .from(observations)
    .leftJoin(floors, eq(observations.floorId, floors.id))
    .where(eq(observations.projectId, projectId))
    .groupBy(floors.name)

  const statusMap = Object.fromEntries(statusCounts.map(s => [s.status, Number(s.count)]))
  const priorityMap = Object.fromEntries(priorityCounts.map(p => [p.priority, Number(p.count)]))

  return {
    totalObservations: Object.values(statusMap).reduce((a, b) => a + b, 0),
    openObservations: statusMap['open'] || 0,
    inProgressObservations: statusMap['in_progress'] || 0,
    resolvedObservations: (statusMap['resolved'] || 0) + (statusMap['closed'] || 0),
    criticalCount: priorityMap['critical'] || 0,
    highCount: priorityMap['high'] || 0,
    mediumCount: priorityMap['medium'] || 0,
    lowCount: priorityMap['low'] || 0,
    byCategory: categoryCounts.map(c => ({
      category: c.category || 'Non catégorisé',
      count: Number(c.count),
      color: c.color || '#6B7280',
    })),
    byFloor: floorCounts.map(f => ({
      floor: f.floor || 'Sans étage',
      count: Number(f.count),
    })),
  }
}
