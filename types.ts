export enum UserRole {
  DEVELOPER = 'DEVELOPER',
  ADMIN = 'ADMIN'
}

export interface AccessoryItem {
  id: string;
  name: string;
  totalQuantity: number;
  category: 'Device' | 'Cable' | 'Peripheral';
}

export interface User {
  id: string;
  name: string;
  employeeId?: string;
  email?: string;
  role: UserRole;
}

export interface LogEntry {
  id: string;
  date: string; // ISO Date string YYYY-MM-DD
  userId: string;
  userName: string;
  userRole: string; // Stored as string for historical persistence
  accessories: string[]; // Array of Accessory IDs
  remarks: string;
  timestamp: number;
}

export interface DateFilter {
  start: string;
  end: string;
}
