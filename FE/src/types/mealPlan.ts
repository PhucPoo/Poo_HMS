export interface MealPlanDetailDto {
  mealPlanDetailID: number;
  mealPlanID: number;
  foodID: number;
  mealType: string;
  quantity: number;
  calories: number | null;
  protein: number | null;
  carb: number | null;
  fat: number | null;
  foodName: string | null;
  foodImage: string | null;
}

export interface MealPlanDto {
  mealPlanID: number;
  userID: number;
  planDate: string;
  totalCalories: number;
  totalProtein: number;
  totalCarb: number;
  totalFat: number;
  notes: string | null;
  details: MealPlanDetailDto[] | null;
}

export interface MealPlanResultDto {
  success: boolean;
  message: string;
  data: MealPlanDto | null;
  items: MealPlanDto[] | null;
  warnings?: string[] | null;
}

export interface FoodRecommendationDto {
  foodID: number;
  foodName: string;
  categoryName: string;
  description: string | null;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  image: string | null;
  cookingTime: number | null;
  difficulty: string | null;
}

export interface FoodResultDto {
  success: boolean;
  message: string;
  foods: FoodRecommendationDto[] | null;
  foodDetail?: {
    foodID: number;
    image: string | null;
  } | null;
  data?: {
    foodID: number;
    image: string | null;
  } | null;
}

export interface MealPlanItemPayload {
  foodID: number;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Soup' | 'Dessert';
  quantity: number;
}

export interface CreateMealPlanPayload {
  planDate: string;
  notes?: string;
  items?: MealPlanItemPayload[];
}
