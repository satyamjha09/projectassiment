
import { ApiRequest } from '../models/api.model';

const STORAGE_KEY = 'api_client_history_nextjs';
const MAX_HISTORY_ITEMS = 50;

export function loadHistoryFromStorage(): ApiRequest[] {
  try {
    const storedHistory = localStorage.getItem(STORAGE_KEY);
    return storedHistory ? JSON.parse(storedHistory) : [];
  } catch (e) {
    console.error('Failed to load history from localStorage', e);
    return [];
  }
}

function saveHistoryToStorage(history: ApiRequest[]): void {
    try {
        const serializedHistory = JSON.stringify(history);
        localStorage.setItem(STORAGE_KEY, serializedHistory);
    } catch (e) {
        console.error('Failed to save history to localStorage', e);
    }
}

export function saveRequest(currentHistory: ApiRequest[], request: ApiRequest): ApiRequest[] {
  const newRequestEntry = { ...request, timestamp: Date.now(), id: crypto.randomUUID() };

  const filteredHistory = currentHistory.filter(
    item => !(item.method === newRequestEntry.method && item.url === newRequestEntry.url)
  );

  const updatedHistory = [newRequestEntry, ...filteredHistory].slice(0, MAX_HISTORY_ITEMS);
  saveHistoryToStorage(updatedHistory);
  return updatedHistory;
}

export function clearHistory(): ApiRequest[] {
  saveHistoryToStorage([]);
  return [];
}

export function deleteRequest(currentHistory: ApiRequest[], id: string): ApiRequest[] {
  const updatedHistory = currentHistory.filter(req => req.id !== id);
  saveHistoryToStorage(updatedHistory);
  return updatedHistory;
}
