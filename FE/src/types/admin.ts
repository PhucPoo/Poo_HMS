export interface DashboardMetrics {
  totalUsers: number;
  totalFoods: number;
  totalMealPlans: number;
  activeUsers: number;
  retentionRate: number;
  newUsersThisMonth: number;
  newFoodsThisMonth: number;
  newMealPlansThisMonth: number;
}

export interface TopUsedFood {
  rank: number;
  foodID: number;
  foodName: string;
  image?: string;
  categoryName?: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  usageCount: number;
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  metrics?: DashboardMetrics;
  topFoods?: TopUsedFood[];
}

export interface AdminUserDto {
  userID: number;
  fullName: string;
  email: string;
  phone?: string;
  avatar?: string;
  roleID: number;
  roleName: string;
  status: string;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminUserDetailDto extends AdminUserDto {
  healthProfileID?: number;
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  bmi?: number;
  bmr?: number;
  tdee?: number;
  activityLevel?: string;
}

export interface AdminUserResultDto {
  success: boolean;
  message: string;
  users?: AdminUserDto[];
  data?: AdminUserDto;
  userDetail?: AdminUserDetailDto;
}

export interface AdminFoodDto {
  foodID: number;
  categoryID: number;
  categoryName?: string;
  foodName: string;
  description?: string;
  calories: number;
  protein: number;
  carb: number;
  fat: number;
  fiber?: number;
  vitaminA?: number;
  vitaminC?: number;
  vitaminD?: number;
  calcium?: number;
  iron?: number;
  zinc?: number;
  magnesium?: number;
  image?: string;
  cookingTime?: number;
  difficulty?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminFoodIngredientDto {
  foodIngredientID: number;
  foodID: number;
  ingredientID: number;
  ingredientName: string;
  quantity: number | null;
  unit?: string;
  caloriesPer100g?: number | null;
  nutritionSource?: string | null;
}

export interface AdminIngredientCatalogDto {
  ingredientID: number;
  ingredientName: string;
  caloriesPer100g?: number | null;
  nutritionSource?: string | null;
}

export interface AdminFoodDetailDto extends AdminFoodDto {
  ingredients: AdminFoodIngredientDto[];
  averageRating: number;
  reviewCount: number;
  isFavorite: boolean;
}

export interface FoodCategoryDto {
  categoryID: number;
  categoryName: string;
  description?: string;
  createdAt: string;
}

export interface AdminFoodResultDto {
  success: boolean;
  message: string;
  foods?: AdminFoodDto[];
  pageNumber?: number;
  pageSize?: number;
  totalCount?: number;
  totalPages?: number;
  data?: AdminFoodDto;
  foodDetail?: AdminFoodDetailDto;
  categories?: FoodCategoryDto[];
  category?: FoodCategoryDto;
  ingredientCatalog?: AdminIngredientCatalogDto[];
  ingredient?: AdminIngredientCatalogDto;
}

export interface MealPlanDetailItemDto {
  mealPlanDetailID?: number;
  mealPlanID?: number;
  foodID: number;
  foodName?: string;
  mealType: string;
  quantity: number;
  calories?: number;
  protein?: number;
  carb?: number;
  fat?: number;
}

export interface AdminMealPlanDto {
  mealPlanID: number;
  userID: number;
  userName?: string;
  userEmail?: string;
  userAvatar?: string | null;
  planDate: string;
  totalCalories: number;
  totalProtein: number;
  totalCarb: number;
  totalFat: number;
  mealPlanScore?: number | null;
  notes?: string;
  status: string;
  rejectionReason?: string | null;
  createdAt?: string;
  details?: MealPlanDetailItemDto[];
}

export interface AdminMealPlanResultDto {
  success: boolean;
  message: string;
  items?: AdminMealPlanDto[];
  data?: AdminMealPlanDto;
}
