import apiClient from './apiClient';
import type { ExerciseDto } from '@/types/exercise';

export const exerciseApi = {
  getAll: () => apiClient.get<ExerciseDto[]>('/exercises'),
  getById: (id: number) => apiClient.get<ExerciseDto>(`/exercises/${id}`),
  create: (payload: unknown) => apiClient.post('/exercises', payload),
};
