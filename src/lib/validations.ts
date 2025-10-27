// Zod validation schemas for KidDay Web
import { z } from 'zod';

// Enums
export const membershipRoleSchema = z.enum(['ADMIN', 'CONTRIBUTOR', 'READER']);

export const eventTypeSchema = z.enum([
  'FEEDING',
  'SLEEP',
  'DIAPER',
  'MEDICATION',
  'MOOD',
  'ACTIVITY',
  'HEALTH',
]);

// Event Payload Schemas
export const feedingPayloadSchema = z.object({
  method: z.enum(['bottle', 'breast', 'solid']),
  qty_ml: z.number().positive().optional(),
  side: z.enum(['L', 'R']).optional(),
});

export const sleepPayloadSchema = z.object({
  quality: z.number().int().min(1).max(5).optional(),
  awakenings: z.number().int().min(0).optional(),
});

export const diaperPayloadSchema = z.object({
  pee: z.boolean(),
  poop: z.boolean(),
  texture: z.enum(['soft', 'normal', 'hard']).optional(),
});

export const medicationPayloadSchema = z.object({
  name: z.string().min(1),
  dose: z.string().min(1),
  reason: z.string().optional(),
  scheduled_at: z.string().datetime().optional(),
});

export const moodPayloadSchema = z.object({
  scale: z.number().int().min(1).max(5),
  emoji: z.string().min(1),
});

export const activityPayloadSchema = z.object({
  name: z.string().min(1),
  duration_min: z.number().positive().optional(),
});

export const healthPayloadSchema = z.object({
  temperature_c: z.number().positive().max(45).optional(),
  symptoms: z.array(z.string()).optional(),
});

// Form Schemas
export const createChildSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  date_of_birth: z.string().date().optional(),
  photo_url: z.string().url().optional().or(z.literal('')),
  notes: z.string().max(1000).optional(),
});

export const updateChildSchema = createChildSchema.partial();

export const createEventSchema = z.object({
  child_id: z.string().uuid(),
  type: eventTypeSchema,
  start_at: z.string().datetime().optional(),
  end_at: z.string().datetime().optional(),
  payload: z.record(z.string(), z.unknown()), // Will be validated based on type
  notes: z.string().max(500).optional(),
});

export const updateEventSchema = createEventSchema
  .omit({ child_id: true })
  .partial();

export const createCommentSchema = z.object({
  event_id: z.string().uuid(),
  text: z.string().min(1).max(500),
  emoji: z.string().emoji().optional(),
});

export const createShareSchema = z.object({
  child_id: z.string().uuid(),
  role: membershipRoleSchema,
  expires_in_hours: z.number().positive().default(24),
});

export const createMembershipSchema = z.object({
  child_id: z.string().uuid(),
  user_email: z.string().email(),
  role: membershipRoleSchema,
});

export const timelineFiltersSchema = z.object({
  type: z.array(eventTypeSchema).optional(),
  author: z.array(z.string().uuid()).optional(),
  dateRange: z
    .object({
      start: z.date(),
      end: z.date(),
    })
    .optional(),
});

// Validate event payload based on type
export function validateEventPayload(type: string, payload: unknown) {
  switch (type) {
    case 'FEEDING':
      return feedingPayloadSchema.parse(payload);
    case 'SLEEP':
      return sleepPayloadSchema.parse(payload);
    case 'DIAPER':
      return diaperPayloadSchema.parse(payload);
    case 'MEDICATION':
      return medicationPayloadSchema.parse(payload);
    case 'MOOD':
      return moodPayloadSchema.parse(payload);
    case 'ACTIVITY':
      return activityPayloadSchema.parse(payload);
    case 'HEALTH':
      return healthPayloadSchema.parse(payload);
    default:
      throw new Error(`Unknown event type: ${type}`);
  }
}

// Export types from schemas
export type CreateChildInput = z.infer<typeof createChildSchema>;
export type UpdateChildInput = z.infer<typeof updateChildSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type CreateShareInput = z.infer<typeof createShareSchema>;
export type CreateMembershipInput = z.infer<typeof createMembershipSchema>;
export type TimelineFilters = z.infer<typeof timelineFiltersSchema>;
