import { z } from 'zod';

export const barberServiceSchema = z.object({
  id: z.string().uuid(),
  barber_id: z.string().uuid(),
  name: z.string(),
  price: z.string(),
  duration_minutes: z.number(),
  is_active: z.boolean(),
  created_at: z.string(),
});

export const barberPhotoSchema = z.object({
  id: z.string().uuid(),
  barber_id: z.string().uuid(),
  file_key: z.string(),
  is_primary: z.boolean(),
  created_at: z.string(),
});

export const scheduleSchema = z.object({
  id: z.string().uuid(),
  barber_id: z.string().uuid(),
  day_of_week: z.number(),
  start_time: z.string(),
  end_time: z.string(),
  is_available: z.boolean(),
});

export const barberProfileSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  address: z.string().nullable(),
  city: z.string().nullable(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
  avg_rating: z.number().nullable(),
  review_count: z.number(),
  is_active: z.boolean(),
  has_visibility_penalty: z.boolean(),
  kyc_status: z.enum(['none', 'pending', 'approved', 'rejected']).optional(),
  created_at: z.string(),
  updated_at: z.string(),
  services: z.array(barberServiceSchema).optional(),
  photos: z.array(barberPhotoSchema).optional(),
  schedules: z.array(scheduleSchema).optional(),
});

export type BarberProfile = z.infer<typeof barberProfileSchema>;

export interface BarberService {
  id: string;
  barber_id: string;
  name: string;
  price: string | number;
  duration_minutes: number;
  is_active: boolean;
  created_at: string;
}

export interface BarberPhoto {
  id: string;
  barber_id: string;
  file_key: string;
  is_primary: boolean;
  created_at: string;
}

export interface Schedule {
  id: string;
  barber_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_available: boolean;
}

export interface BarberListItem {
  id: string;
  name: string;
  name_secondary?: string;
  description: string | null;
  city: string | null;
  avg_rating: number | null;
  review_count: number;
  is_active: boolean;
  primary_photo: string | null;
  kyc_status?: 'none' | 'pending' | 'approved' | 'rejected';
}

export const barberListSchema = z.object({
  items: z.array(z.object({
    id: z.string().uuid(),
    name: z.string(),
    description: z.string().nullable(),
    city: z.string().nullable(),
    avg_rating: z.number().nullable(),
    review_count: z.number(),
    is_active: z.boolean(),
    primary_photo: z.string().optional(),
    kyc_status: z.enum(['none', 'pending', 'approved', 'rejected']).optional(),
  })),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  pages: z.number(),
});