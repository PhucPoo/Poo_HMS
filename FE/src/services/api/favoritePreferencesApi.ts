import apiClient from './apiClient'

export interface FavoritePreference {
  id: number
  name: string
}

interface FavoritePreferencesResponse {
  success: boolean
  data: FavoritePreference[]
}

export const favoritePreferencesApi = {
  get: () => apiClient.get<FavoritePreferencesResponse>('/favorite-preferences'),
  replace: (names: string[]) =>
    apiClient.put<FavoritePreferencesResponse>('/favorite-preferences', { names }),
}
