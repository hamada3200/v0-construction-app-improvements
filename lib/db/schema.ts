import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  date,
  timestamp,
  decimal,
} from 'drizzle-orm/pg-core'

export const projects = pgTable('projects', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  address: text('address'),
  clientName: varchar('client_name', { length: 255 }),
  architect: varchar('architect', { length: 255 }),
  controlBureau: varchar('control_bureau', { length: 255 }),
  startDate: date('start_date'),
  status: varchar('status', { length: 50 }).default('in_progress'),
  imageUrl: text('image_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

export const floors = pgTable('floors', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  levelNumber: integer('level_number'),
  description: text('description'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  color: varchar('color', { length: 50 }),
  icon: varchar('icon', { length: 100 }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const observations = pgTable('observations', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').notNull(),
  floorId: integer('floor_id'),
  categoryId: integer('category_id'),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  priority: varchar('priority', { length: 20 }).default('medium'),
  status: varchar('status', { length: 50 }).default('open'),
  companyResponsible: varchar('company_responsible', { length: 255 }),
  locationDetails: text('location_details'),
  gpsLatitude: decimal('gps_latitude', { precision: 10, scale: 8 }),
  gpsLongitude: decimal('gps_longitude', { precision: 11, scale: 8 }),
  dueDate: date('due_date'),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
})

export const photos = pgTable('photos', {
  id: serial('id').primaryKey(),
  observationId: integer('observation_id').notNull(),
  url: text('url').notNull(),
  pathname: text('pathname'),
  photoType: varchar('photo_type', { length: 20 }).default('before'),
  caption: text('caption'),
  takenAt: timestamp('taken_at', { withTimezone: true }).defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
})

export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  projectId: integer('project_id').notNull(),
  reportType: varchar('report_type', { length: 50 }).notNull(),
  organizationMode: varchar('organization_mode', { length: 50 }).default('by_floor'),
  generatedAt: timestamp('generated_at', { withTimezone: true }).defaultNow(),
  pdfUrl: text('pdf_url'),
  notes: text('notes'),
})

// Types
export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type Floor = typeof floors.$inferSelect
export type NewFloor = typeof floors.$inferInsert
export type Category = typeof categories.$inferSelect
export type Observation = typeof observations.$inferSelect
export type NewObservation = typeof observations.$inferInsert
export type Photo = typeof photos.$inferSelect
export type NewPhoto = typeof photos.$inferInsert
export type Report = typeof reports.$inferSelect
