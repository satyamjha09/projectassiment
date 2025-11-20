
import { Injectable, signal, effect } from '@angular/core';
import { ApiRequest } from '../models/api.model';

@Injectable({
  providedIn: 'root',
})
export class HistoryService {
  private readonly STORAGE_KEY = 'api_client_history';
  private readonly MAX_HISTORY_ITEMS = 50;

  history = signal<ApiRequest[]>(this.loadHistoryFromStorage());

  constructor() {
    // Effect to save history to localStorage whenever it changes
    effect(() => {
      try {
        const serializedHistory = JSON.stringify(this.history());
        localStorage.setItem(this.STORAGE_KEY, serializedHistory);
      } catch (e) {
        console.error('Failed to save history to localStorage', e);
      }
    });
  }

  private loadHistoryFromStorage(): ApiRequest[] {
    try {
      const storedHistory = localStorage.getItem(this.STORAGE_KEY);
      return storedHistory ? JSON.parse(storedHistory) : [];
    } catch (e) {
      console.error('Failed to load history from localStorage', e);
      return [];
    }
  }

  saveRequest(request: ApiRequest): void {
    this.history.update(currentHistory => {
      // Create a new request object with a fresh timestamp and ID
      const newRequestEntry = { ...request, timestamp: Date.now(), id: crypto.randomUUID() };

      // Remove any previous entries with the same method and URL to avoid clutter
      const filteredHistory = currentHistory.filter(
        item => !(item.method === newRequestEntry.method && item.url === newRequestEntry.url)
      );

      // Add the new request to the top and slice to maintain max size
      const updatedHistory = [newRequestEntry, ...filteredHistory];
      return updatedHistory.slice(0, this.MAX_HISTORY_ITEMS);
    });
  }

  clearHistory(): void {
    this.history.set([]);
  }
  
  deleteRequest(id: string): void {
    this.history.update(currentHistory => currentHistory.filter(req => req.id !== id));
  }
}
