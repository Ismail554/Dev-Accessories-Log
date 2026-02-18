import { LogEntry, User } from '../types';

const LOGS_KEY = 'devgear_logs';
const USER_KEY = 'devgear_user';

const USERS_REGISTRY_KEY = 'devgear_users_registry';

export const getLogs = (): LogEntry[] => {
  try {
    const data = localStorage.getItem(LOGS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to parse logs", error);
    return [];
  }
};

export const saveLog = (entry: LogEntry): void => {
  const logs = getLogs();
  logs.push(entry);
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
};

export const updateLog = (updatedEntry: LogEntry): void => {
  const logs = getLogs();
  const index = logs.findIndex(l => l.id === updatedEntry.id);
  if (index !== -1) {
    logs[index] = updatedEntry;
    localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
  }
};

export const deleteLog = (logId: string): void => {
  const logs = getLogs();
  const filteredLogs = logs.filter(l => l.id !== logId);
  localStorage.setItem(LOGS_KEY, JSON.stringify(filteredLogs));
};

// User Management
export const getUsers = (): User[] => {
  try {
    const data = localStorage.getItem(USERS_REGISTRY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    return [];
  }
};

export const saveUserToRegistry = (user: User): void => {
  const users = getUsers();
  // Check if user already exists (by ID or Email logic if needed, simplify to ID for now)
  const existingIndex = users.findIndex(u => u.id === user.id);

  if (existingIndex >= 0) {
    users[existingIndex] = user; // Update
  } else {
    users.push(user); // Add new
  }

  localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(users));
};

export const deleteUser = (userId: string): void => {
  const users = getUsers();
  const filteredUsers = users.filter(u => u.id !== userId);
  localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(filteredUsers));
};

export const getCurrentUser = (): User | null => {
  try {
    const data = localStorage.getItem(USER_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    return null;
  }
};

export const setCurrentUser = (user: User): void => {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearCurrentUser = (): void => {
  localStorage.removeItem(USER_KEY);
};
