import { z } from 'zod';

export const appointmentServiceSchema = z.object({
  id: z.string().uuid(),
  appointment_id: z.string().uuid(),
  service_id: z.string().uuid().nullable(),
  name: z.string(),
  price: z.string(),
  duration_minutes: z.number(),
});

export type AppointmentService = z.infer<typeof appointmentServiceSchema>;

export const appointmentSchema = z.object({
  id: z.string().uuid(),
  client_id: z.string().uuid(),
  barber_id: z.string().uuid(),
  barber_profile_id: z.string().uuid(),
  status: z.enum(['pending', 'accepted', 'rejected', 'completed', 'cancelled', 'en_camino', 'arriving', 'en_servicio']),
  scheduled_at: z.string(),
  notes: z.string().nullable(),
  total_price: z.string(),
  is_paid: z.boolean(),
  payment_method: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  services: z.array(appointmentServiceSchema).default([]),
  barber_profile: z.object({
    id: z.string().uuid(),
    name: z.string(),
    primary_photo: z.string().nullable(),
  }).optional(),
});

export type Appointment = z.infer<typeof appointmentSchema>;

export const appointmentListSchema = z.object({
  items: z.array(appointmentSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  pages: z.number(),
});

export const createAppointmentSchema = z.object({
  barber_id: z.string().uuid(),
  barber_profile_id: z.string().uuid(),
  scheduled_at: z.string(),
  timezone: z.string().optional(),
  notes: z.string().optional(),
  services: z.array(z.object({
    service_id: z.string().uuid().optional(),
    name: z.string(),
    price: z.number(),
    duration_minutes: z.number(),
  })).default([]),
});

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;

export const reviewSchema = z.object({
  id: z.string().uuid(),
  appointment_id: z.string().uuid(),
  client_id: z.string().uuid(),
  barber_id: z.string().uuid(),
  barber_profile_id: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().nullable(),
  is_visible: z.boolean(),
  created_at: z.string(),
});

export type Review = z.infer<typeof reviewSchema>;

export const paymentSchema = z.object({
  id: z.string().uuid(),
  appointment_id: z.string().uuid(),
  client_id: z.string().uuid(),
  barber_id: z.string().uuid(),
  method: z.enum(['cash', 'transfer', 'platform']),
  status: z.enum(['pending', 'confirmed', 'failed']),
  amount: z.string(),
  currency: z.string(),
  transaction_id: z.string().nullable(),
  reference: z.string().nullable(),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Payment = z.infer<typeof paymentSchema>;

export const chatMessageSchema = z.object({
  id: z.string().uuid(),
  appointment_id: z.string().uuid(),
  sender_id: z.string().uuid(),
  content: z.string(),
  is_read: z.boolean(),
  created_at: z.string(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;
