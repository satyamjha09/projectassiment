
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { catchError, firstValueFrom, of, timeout } from 'rxjs';

import { RequestFormComponent } from './components/request-form/request-form.component';
import { ResponseViewerComponent } from './components/response-viewer/response-viewer.component';
import { HistoryPanelComponent } from './components/history-panel/history-panel.component';
import { HistoryService } from './services/history.service';
import { ApiRequest, ApiResponse } from './models/api.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RequestFormComponent, ResponseViewerComponent, HistoryPanelComponent],
})
export class AppComponent {
  private http = inject(HttpClient);
  private historyService = inject(HistoryService);

  // Signals for state management
  currentRequest = signal<ApiRequest>({
    id: crypto.randomUUID(),
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/todos/1',
    headers: '{}',
    body: '',
    timestamp: Date.now(),
  });
  response = signal<ApiResponse | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  async handleSendRequest(request: ApiRequest): Promise<void> {
    this.loading.set(true);
    this.response.set(null);
    this.error.set(null);
    this.currentRequest.set(request);

    const startTime = performance.now();
    let headers: HttpHeaders;
    try {
      const parsedHeaders = JSON.parse(request.headers || '{}');
      headers = new HttpHeaders(parsedHeaders);
    } catch (e) {
      this.error.set('Invalid JSON in headers.');
      this.loading.set(false);
      return;
    }
    
    let body: any = null;
    if (request.method !== 'GET' && request.body) {
        try {
            body = JSON.parse(request.body);
        } catch(e) {
            body = request.body; // Send as text if not valid JSON
        }
    }

    const requestOptions = {
      headers,
      body,
      observe: 'response' as const,
    };

    try {
      const httpCall$ = this.http.request(
        request.method,
        request.url,
        requestOptions
      );

      const res: any = await firstValueFrom(
        httpCall$.pipe(
            timeout(15000), // 15 second timeout
            catchError((err: HttpErrorResponse) => {
                this.error.set(`Error: ${err.status} ${err.statusText}. ${err.message}`);
                return of(err);
            })
        )
      );

      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);

      if (res instanceof HttpErrorResponse) {
        this.response.set({
          status: res.status,
          statusText: res.statusText,
          headers: this.parseHeaders(res.headers),
          body: res.error,
          time: duration,
          size: res.error ? JSON.stringify(res.error).length : 0,
        });
      } else {
         this.response.set({
          status: res.status,
          statusText: res.statusText,
          headers: this.parseHeaders(res.headers),
          body: res.body,
          time: duration,
          size: res.body ? JSON.stringify(res.body).length : 0,
        });
      }

      this.historyService.saveRequest(request);

    } catch (e: any) {
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);
      this.error.set(e.message || 'An unknown error occurred.');
      this.response.set({
        status: 0,
        statusText: 'Request Failed',
        headers: {},
        body: { error: e.message },
        time: duration,
        size: 0,
      });
    } finally {
      this.loading.set(false);
    }
  }
  
  parseHeaders(headers: HttpHeaders): Record<string, string> {
      const result: Record<string, string> = {};
      headers.keys().forEach(key => {
          result[key] = headers.get(key) || '';
      });
      return result;
  }

  handleLoadFromHistory(request: ApiRequest): void {
    this.currentRequest.set(request);
    this.response.set(null);
    this.error.set(null);
  }
}
