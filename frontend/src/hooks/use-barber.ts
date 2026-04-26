import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { barberProfileSchema, BarberProfile, BarberListItem, barberListSchema, BarberService, BarberPhoto, Schedule } from '../schemas/barber';
import { appointmentSchema, Appointment, appointmentListSchema, CreateAppointmentInput } from '../schemas/appointment';

const BARBER_KEYS = {
  list: (params: Record<string, unknown>) => ['barbers', 'list', params] as const,
  detail: (id: string) => ['barbers', id] as const,
  myProfile: ['barbers', 'my'] as const,
  myServices: ['barbers', 'services'] as const,
};

const APPOINTMENT_KEYS = {
  list: (params: Record<string, unknown>) => ['appointments', 'list', params] as const,
  detail: (id: string) => ['appointments', id] as const,
};

export function useBarbers(params: {
  city?: string;
  min_rating?: number;
  is_active?: boolean;
  page?: number;
  limit?: number;
} = {}) {
  return useQuery({
    queryKey: BARBER_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.city) searchParams.set('city', params.city);
      if (params.min_rating) searchParams.set('min_rating', params.min_rating.toString());
      if (params.is_active !== undefined) searchParams.set('is_active', params.is_active.toString());
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());

      const response = await apiClient<{ items: BarberListItem[]; total: number; page: number; limit: number; pages: number }>(
        `/barbers?${searchParams.toString()}`
      );
      return barberListSchema.parse(response);
    },
  });
}

export function useBarber(barberId: string) {
  return useQuery({
    queryKey: BARBER_KEYS.detail(barberId),
    queryFn: async () => {
      const response = await apiClient<BarberProfile>(`/barbers/${barberId}`);
      return barberProfileSchema.parse(response);
    },
    enabled: !!barberId,
  });
}

export function useMyBarberProfile() {
  return useQuery({
    queryKey: BARBER_KEYS.myProfile,
    queryFn: async () => {
      const response = await apiClient<BarberProfile>('/barbers/me');
      return barberProfileSchema.parse(response);
    },
    retry: false,
  });
}

export function useCreateBarberProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      description?: string;
      address?: string;
      city?: string;
      lat?: number;
      lng?: number;
    }) => {
      return apiClient<BarberProfile>('/barbers', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useUpdateBarberProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name?: string;
      description?: string;
      address?: string;
      city?: string;
      lat?: number;
      lng?: number;
      is_active?: boolean;
    }) => {
      const profile = queryClient.getQueryData<BarberProfile>(BARBER_KEYS.myProfile);
      if (!profile) throw new Error('No profile found');
      return apiClient<BarberProfile>(`/barbers/${profile.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useAddBarberService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      name: string;
      price: number;
      duration_minutes: number;
    }) => {
      const profile = queryClient.getQueryData<BarberProfile>(BARBER_KEYS.myProfile);
      if (!profile) throw new Error('No profile found');
      return apiClient<BarberService>(`/barbers/${profile.id}/services`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useDeleteBarberService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (serviceId: string) => {
      const profile = queryClient.getQueryData<BarberProfile>(BARBER_KEYS.myProfile);
      if (!profile) throw new Error('No profile found');
      return apiClient(`/barbers/${profile.id}/services/${serviceId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useAddBarberPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (fileKey: string) => {
      const profile = queryClient.getQueryData<BarberProfile>(BARBER_KEYS.myProfile);
      if (!profile) throw new Error('No profile found');
      return apiClient<BarberPhoto>(`/barbers/${profile.id}/photos`, {
        method: 'POST',
        body: JSON.stringify({ file_key: fileKey, is_primary: false }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useAddSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      day_of_week: number;
      start_time: string;
      end_time: string;
      is_available?: boolean;
    }) => {
      const profile = queryClient.getQueryData<BarberProfile>(BARBER_KEYS.myProfile);
      if (!profile) throw new Error('No profile found');
      return apiClient<Schedule>(`/barbers/${profile.id}/schedule`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (scheduleId: string) => {
      const profile = queryClient.getQueryData<BarberProfile>(BARBER_KEYS.myProfile);
      if (!profile) throw new Error('No profile found');
      return apiClient(`/barbers/${profile.id}/schedule/${scheduleId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BARBER_KEYS.myProfile });
    },
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateAppointmentInput) => {
      return apiClient<Appointment>('/appointments', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useAppointments(params: { status?: string; page?: number; limit?: number } = {}) {
  return useQuery({
    queryKey: APPOINTMENT_KEYS.list(params),
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      if (params.status) searchParams.set('status', params.status);
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());

      const response = await apiClient<{ items: Appointment[]; total: number; page: number; limit: number; pages: number }>(
        `/appointments?${searchParams.toString()}`
      );
      return appointmentListSchema.parse(response);
    },
  });
}

export function useAppointment(appointmentId: string) {
  return useQuery({
    queryKey: APPOINTMENT_KEYS.detail(appointmentId),
    queryFn: async () => {
      const response = await apiClient<Appointment>(`/appointments/${appointmentId}`);
      return appointmentSchema.parse(response);
    },
    enabled: !!appointmentId,
  });
}

export function useAcceptAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appointmentId: string) => {
      return apiClient<Appointment>(`/appointments/${appointmentId}/accept`, {
        method: 'PUT',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useRejectAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appointmentId: string) => {
      return apiClient<Appointment>(`/appointments/${appointmentId}/reject`, {
        method: 'PUT',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appointmentId: string) => {
      return apiClient<Appointment>(`/appointments/${appointmentId}/complete`, {
        method: 'PUT',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appointmentId: string) => {
      return apiClient<Appointment>(`/appointments/${appointmentId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}