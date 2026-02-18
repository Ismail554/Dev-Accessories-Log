import { LogEntry, User } from '../types';

const LOGS_KEY = 'devgear_logs';
const USER_KEY = 'devgear_user';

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
