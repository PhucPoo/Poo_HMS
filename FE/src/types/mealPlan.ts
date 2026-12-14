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
  status?: string;
  rejectionReason?: string | null;
  details: MealPlanDetailDto[] | null;
  recommendationScore?: MealPlanScoreDto | null;
}

export interface MealPlanResultDto {
  success: boolean;
  message: string;
  data: MealPlanDto | null;
  items: MealPlanDto[] | null;
  warnings?: string[] | null;
  score?: MealPlanScoreDto | null;
  targetCalories?: number | null;
}

export interface MealPlanScoreDto {
  totalScore: number;
  goalScore: number;
  diseaseScore: number;
  balanceScore: number;
  favoriteScore: number | null;
  menuCalories: number;
  targetCalories: number;
  proteinPercentage: number;
  carbPercentage: number;
  fatPercentage: number;
  safeDishCount: number;
  totalDishCount: number;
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

export interface FoodIngredientDto {
  ingredientID: number;
  ingredientName: string;
  quantity: number;
  unit: string | null;
}

export interface FoodDetailDto extends FoodRecommendationDto {
  categoryID: number;
  fiber: number | null;
  vitaminA: number | null;
  vitaminC: number | null;
  vitaminD: number | null;
  calcium: number | null;
  iron: number | null;
  zinc: number | null;
  magnesium: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  ingredients: FoodIngredientDto[];
  averageRating: number;
  reviewCount: number;
  isFavorite: boolean;
}

export interface FoodResultDto {
  success: boolean;
  message: string;
  foods: FoodRecommendationDto[] | null;
  pageNumber?: number | null;
  pageSize?: number | null;
  totalCount?: number | null;
  totalPages?: number | null;
  foodDetail?: FoodDetailDto | null;
  data?: {
    foodID: number;
    image: string | null;
  } | null;
}

export interface MealPlanItemPayload {
  foodID: number;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Dessert';
  quantity: number;
}

export interface CreateMealPlanPayload {
  planDate: string;
  notes?: string;
  items?: MealPlanItemPayload[];
}
