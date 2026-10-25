export interface ExerciseDto {
  id: number;
  name: string;
  muscleGroup: string;
  caloriesPerMinute: number;
  difficulty: string | null;
  description: string | null;
  image: string | null;
  link: string | null;
  isActive: boolean;
}

export interface ExercisePayload {
  name: string;
  muscleGroup: string;
  caloriesPerMinute: number;
  difficulty: string | null;
  description: string | null;
  image: string | null;
  link: string | null;
  isActive: boolean;
}
