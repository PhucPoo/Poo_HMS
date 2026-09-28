export type UserRole = 'Admin' | 'User';

export type User = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
};
