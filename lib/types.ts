// Core types for the construction site management app

export type Priority = 'critical' | 'high' | 'medium' | 'low'
export type Status = 'open' | 'in_progress' | 'resolved' | 'closed'
export type PhotoType = 'before' | 'after'
export type ProjectStatus = 'planning' | 'in_progress' | 'on_hold' | 'completed'
export type ReportOrganization = 'by_floor' | 'by_category'

export interface Project {
  id: number
  name: string
  description: string | null
  address: string | null
  clientName: string | null
  architect: string | null
  controlBureau: string | null
  startDate: Date | null
  status: ProjectStatus
  imageUrl: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Floor {
  id: number
  projectId: number
  name: string
  levelNumber: number | null
  description: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Category {
  id: number
  name: string
  color: string | null
  icon: string | null
  createdAt: Date
}

export interface Observation {
  id: number
  projectId: number
  floorId: number | null
  categoryId: number | null
  title: string
  description: string | null
  priority: Priority
  status: Status
  companyResponsible: string | null
  locationDetails: string | null
  gpsLatitude: number | null
  gpsLongitude: number | null
  dueDate: Date | null
  resolvedAt: Date | null
  createdAt: Date
  updatedAt: Date
  // Joined fields
  floor?: Floor | null
  category?: Category | null
  photos?: Photo[]
}

export interface Photo {
  id: number
  observationId: number
  url: string
  pathname: string | null
  photoType: PhotoType
  caption: string | null
  takenAt: Date
  createdAt: Date
}

export interface Report {
  id: number
  projectId: number
  reportType: string
  organizationMode: ReportOrganization
  generatedAt: Date
  pdfUrl: string | null
  notes: string | null
}

// Statistics types
export interface ProjectStats {
  totalObservations: number
  openObservations: number
  inProgressObservations: number
  resolvedObservations: number
  criticalCount: number
  highCount: number
  mediumCount: number
  lowCount: number
  byCategory: { category: string; count: number; color: string }[]
  byFloor: { floor: string; count: number }[]
}

// Form types
export interface ProjectFormData {
  name: string
  description?: string
  address?: string
  clientName?: string
  architect?: string
  controlBureau?: string
  startDate?: string
  status?: ProjectStatus
}

export interface FloorFormData {
  name: string
  levelNumber?: number
  description?: string
}

export interface ObservationFormData {
  title: string
  description?: string
  floorId?: number
  categoryId?: number
  priority?: Priority
  status?: Status
  companyResponsible?: string
  locationDetails?: string
  gpsLatitude?: number
  gpsLongitude?: number
  dueDate?: string
}
