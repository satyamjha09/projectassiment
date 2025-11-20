
import { Component, ChangeDetectionStrategy, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiResponse } from '../../models/api.model';

@Component({
  selector: 'app-response-viewer',
  imports: [CommonModule],
  templateUrl: './response-viewer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResponseViewerComponent {
  response = input<ApiResponse | null>(null);
  loading = input<boolean>(false);
  error = input<string | null>(null);

  activeTab = signal<'body' | 'headers'>('body');

  prettyBody = computed(() => {
    const body = this.response()?.body;
    if (body === null || body === undefined) return '';
    if (typeof body === 'object') {
      try {
        return JSON.stringify(body, null, 2);
      } catch (e) {
        return 'Error: Could not stringify response body.';
      }
    }
    return String(body);
  });
  
  prettyHeaders = computed(() => {
    const headers = this.response()?.headers;
    if (!headers) return '';
    try {
      return JSON.stringify(headers, null, 2);
    } catch (e) {
      return 'Error: Could not stringify response headers.';
    }
  });

  statusClass = computed(() => {
    const status = this.response()?.status ?? 0;
    if (status >= 200 && status < 300) return 'text-success';
    if (status >= 400 && status < 500) return 'text-warning';
    if (status >= 500 || status === 0) return 'text-error';
    return 'text-secondary';
  });

  setTab(tab: 'body' | 'headers'): void {
    this.activeTab.set(tab);
  }
  
  formatBytes(bytes: number, decimals = 2): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }
}
