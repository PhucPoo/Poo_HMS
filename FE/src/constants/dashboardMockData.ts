export interface FoodRecommendation {
  id: string;
  name: string;
  category: string;
  badge?: string;
  image: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  prepTime: number; // in minutes
  tags: string[];
  isFavorite?: boolean;
}

export interface MacroItem {
  label: string;
  current: number;
  target: number;
  unit: string;
  color: string;
  trackColor: string;
}

export interface DailyOverviewData {
  calories: {
    current: number;
    target: number;
    percentage: number;
  };
  macros: MacroItem[];
}

export interface FilterChipOption {
  id: string;
  label: string;
  icon?: 'leaf' | 'protein' | 'clock' | 'vietnam';
}

export const CURRENT_USER_MOCK = {
  name: 'Nguyễn Văn A',
  displayName: 'Vân',
  role: 'Thành viên',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80',
  notificationsCount: 2,
};

export const DAILY_OVERVIEW_MOCK: DailyOverviewData = {
  calories: {
    current: 1320,
    target: 1850,
    percentage: 71,
  },
  macros: [
    {
      label: 'Protein',
      current: 78,
      target: 110,
      unit: 'g',
      color: '#166534',
      trackColor: '#e2f0e6',
    },
    {
      label: 'Carbs',
      current: 148,
      target: 210,
      unit: 'g',
      color: '#f59e0b',
      trackColor: '#fef3c7',
    },
    {
      label: 'Chất béo',
      current: 42,
      target: 58,
      unit: 'g',
      color: '#f97316',
      trackColor: '#ffedd5',
    },
  ],
};

export const FILTER_CHIPS_MOCK: FilterChipOption[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'giam-mo', label: 'Giảm mỡ', icon: 'leaf' },
  { id: 'giau-protein', label: 'Giàu protein', icon: 'protein' },
  { id: 'duoi-30-phut', label: 'Dưới 30 phút', icon: 'clock' },
  { id: 'mon-viet', label: 'Món Việt', icon: 'vietnam' },
];

export const FOOD_RECOMMENDATIONS_MOCK: FoodRecommendation[] = [
  {
    id: 'rec-1',
    name: 'Bún gạo lứt ức gà áp chảo',
    category: 'BỮA TRƯA CÂN BẰNG',
    badge: '96% phù hợp',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
    calories: 420,
    protein: 34,
    carbs: 48,
    fat: 9,
    prepTime: 25,
    tags: ['giam-mo', 'giau-protein', 'duoi-30-phut', 'mon-viet'],
    isFavorite: false,
  },
  {
    id: 'rec-2',
    name: 'Cá hồi nướng sốt chanh',
    category: 'GIÀU OMEGA-3',
    image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=600&auto=format&fit=crop&q=80',
    calories: 385,
    protein: 32,
    carbs: 24,
    fat: 14,
    prepTime: 30,
    tags: ['giam-mo', 'giau-protein', 'duoi-30-phut'],
    isFavorite: false,
  },
  {
    id: 'rec-3',
    name: 'Salad bò & quinoa',
    category: 'ÍT ĐƯỜNG',
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80',
    calories: 360,
    protein: 29,
    carbs: 31,
    fat: 11,
    prepTime: 20,
    tags: ['giam-mo', 'giau-protein', 'duoi-30-phut'],
    isFavorite: false,
  },
  {
    id: 'rec-4',
    name: 'Đậu hũ sốt mè rau củ',
    category: 'THUẦN THỰC VẬT',
    badge: 'Mới',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
    calories: 330,
    protein: 21,
    carbs: 42,
    fat: 8,
    prepTime: 18,
    tags: ['giam-mo', 'duoi-30-phut', 'mon-viet'],
    isFavorite: false,
  },
];

export const WEEKLY_PLAN_BANNER_MOCK = {
  title: 'Lập thực đơn lành mạnh cho cả tuần',
  subtitle: '7 ngày · 21 món · Tự động cân bằng dinh dưỡng theo mục tiêu của bạn',
  buttonText: 'Tạo thực đơn',
};
