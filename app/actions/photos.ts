'use server'

import { db } from '@/lib/db'
import { photos } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { del } from '@vercel/blob'
import type { PhotoType } from '@/lib/types'

export async function addPhoto(
  observationId: number,
  projectId: number,
  url: string,
  pathname: string,
  photoType: PhotoType = 'before',
  caption?: string
) {
  const result = await db
    .insert(photos)
    .values({
      observationId,
      url,
      pathname,
      photoType,
      caption: caption || null,
    })
    .returning()
  
  revalidatePath(`/projects/${projectId}`)
  return result[0]
}

export async function updatePhotoCaption(id: number, projectId: number, caption: string) {
  const result = await db
    .update(photos)
    .set({ caption })
    .where(eq(photos.id, id))
    .returning()
  
  revalidatePath(`/projects/${projectId}`)
  return result[0]
}

export async function deletePhoto(id: number, projectId: number) {
  // First get the photo to delete from blob storage
  const photo = await db
    .select()
    .from(photos)
    .where(eq(photos.id, id))
    .limit(1)
  
  if (photo[0]?.url) {
    try {
      await del(photo[0].url)
    } catch (error) {
      console.error('Failed to delete blob:', error)
    }
  }

  await db.delete(photos).where(eq(photos.id, id))
  revalidatePath(`/projects/${projectId}`)
}

export async function getPhotosForObservation(observationId: number) {
  return db
    .select()
    .from(photos)
    .where(eq(photos.observationId, observationId))
}
