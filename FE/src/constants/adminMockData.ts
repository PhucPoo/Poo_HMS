export interface AdminUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

export interface MetricCardData {
  id: string;
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  subtext: string;
  icon: 'users' | 'recipes' | 'mealPlans' | 'retention';
}

export interface UserGrowthWeekData {
  week: number;
  value: number; // in relative percentage or count
  isCurrent?: boolean;
}

export interface MembershipDistributionItem {
  id: string;
  label: string;
  percentage: number;
  color: string;
}

export interface RecentUserData {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  membership: 'Miễn phí' | 'Gói Plus' | 'Gói Pro';
  joinedAt: string;
  status: 'active' | 'suspended';
}

export interface PendingRecipeData {
  id: string;
  title: string;
  author: string;
  submittedAt: string;
  thumbnail: string;
}

export const ADMIN_PROFILE_MOCK: AdminUser = {
  id: 'adm-1',
  name: 'Trần Minh Đức',
  email: 'duc.tm@ankhoe.vn',
  role: 'Super Admin',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
};

export const ADMIN_METRICS_MOCK: MetricCardData[] = [
  {
    id: 'users',
    title: 'Tổng người dùng',
    value: '25.842',
    change: '12,4%',
    changeType: 'increase',
    subtext: 'so với tháng trước',
    icon: 'users',
  },
  {
    id: 'recipes',
    title: 'Công thức hoạt động',
    value: '1.248',
    change: '8,1%',
    changeType: 'increase',
    subtext: '98 công thức mới',
    icon: 'recipes',
  },
  {
    id: 'meal-plans',
    title: 'Lượt tạo thực đơn',
    value: '8.704',
    change: '16,8%',
    changeType: 'increase',
    subtext: 'trong 30 ngày',
    icon: 'mealPlans',
  },
  {
    id: 'retention',
    title: 'Tỷ lệ giữ chân',
    value: '76,3%',
    change: '4,2%',
    changeType: 'increase',
    subtext: 'người dùng tháng',
    icon: 'retention',
  },
];

export const USER_GROWTH_MOCK: UserGrowthWeekData[] = [
  { week: 1, value: 35 },
  { week: 2, value: 45 },
  { week: 3, value: 40 },
  { week: 4, value: 55 },
  { week: 5, value: 65 },
  { week: 6, value: 60 },
  { week: 7, value: 75 },
  { week: 8, value: 70 },
  { week: 9, value: 85 },
  { week: 10, value: 90 },
  { week: 11, value: 80 },
  { week: 12, value: 100, isCurrent: true },
];

export const MEMBERSHIP_DISTRIBUTION_MOCK: MembershipDistributionItem[] = [
  { id: 'free', label: 'Miễn phí', percentage: 61, color: '#15803d' },
  { id: 'plus', label: 'Plus', percentage: 27, color: '#f59e0b' },
  { id: 'pro', label: 'Pro', percentage: 12, color: '#f97316' },
];

export const RECENT_USERS_MOCK: RecentUserData[] = [
  {
    id: 'usr-1',
    name: 'Nguyễn Minh Anh',
    email: 'minhanh@gmail.com',
    membership: 'Gói Plus',
    joinedAt: 'Hôm nay, 09:42',
    status: 'active',
  },
  {
    id: 'usr-2',
    name: 'Trần Quốc Huy',
    email: 'quochuy89@gmail.com',
    membership: 'Miễn phí',
    joinedAt: 'Hôm nay, 08:17',
    status: 'active',
  },
  {
    id: 'usr-3',
    name: 'Lê Thanh Hà',
    email: 'lethanhha@gmail.com',
    membership: 'Gói Pro',
    joinedAt: '30/09, 21:04',
    status: 'active',
  },
  {
    id: 'usr-4',
    name: 'Phạm Gia Bảo',
    email: 'giabao.p@gmail.com',
    membership: 'Gói Plus',
    joinedAt: '30/09, 18:26',
    status: 'suspended',
  },
  {
    id: 'usr-5',
    name: 'Đỗ Ngọc Linh',
    email: 'linh.dc@gmail.com',
    membership: 'Miễn phí',
    joinedAt: '29/09, 14:08',
    status: 'active',
  },
];

export const PENDING_RECIPES_MOCK: PendingRecipeData[] = [
  {
    id: 'p-rec-1',
    title: 'Cơm gà sốt nấm',
    author: 'Bởi thành viên',
    submittedAt: '1 giờ trước',
    thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'p-rec-2',
    title: 'Mì soba rau củ',
    author: 'Bởi thành viên',
    submittedAt: '2 giờ trước',
    thumbnail: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=120&auto=format&fit=crop&q=80',
  },
  {
    id: 'p-rec-3',
    title: 'Smoothie bơ cacao',
    author: 'Bởi thành viên',
    submittedAt: '3 giờ trước',
    thumbnail: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=120&auto=format&fit=crop&q=80',
  },
];
