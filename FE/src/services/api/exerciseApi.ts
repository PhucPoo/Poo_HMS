import apiClient from './apiClient';
import type { ExerciseDto, ExercisePayload } from '@/types/exercise';

export const exerciseApi = {
  getList: () => apiClient.get<ExerciseDto[]>('/exercises'),
  getAll: () => apiClient.get<ExerciseDto[]>('/exercises/admin'),
  getById: (id: number) => apiClient.get<ExerciseDto>(`/exercises/${id}`),
  create: (payload: ExercisePayload) => apiClient.post<ExerciseDto>('/exercises', payload),
  update: (id: number, payload: ExercisePayload) =>
    apiClient.put<ExerciseDto>(`/exercises/${id}`, payload),
  delete: (id: number) => apiClient.delete<void>(`/exercises/${id}`),
};
