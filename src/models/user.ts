export type UserType = 'ADMIN' | 'MANAGER';

export interface User {
  id: string;
  name: string;
  email?: string;
  type: UserType;
  createdAt: number;
  updatedAt: number;
}
