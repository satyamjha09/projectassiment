
import { Component, ChangeDetectionStrategy, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiRequest, HttpMethod } from '../../models/api.model';

@Component({
  selector: 'app-request-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './request-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestFormComponent {
  request = input.required<ApiRequest>();
  sendRequest = output<ApiRequest>();
  
  methods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
  activeTab = signal<'body' | 'headers'>('headers');
  
  // Local state signals for form fields
  requestMethod = signal<HttpMethod>('GET');
  requestUrl = signal('');
  requestHeaders = signal('{}');
  requestBody = signal('');

  constructor() {
    // Effect to update local signals when the input 'request' changes
    effect(() => {
      const req = this.request();
      if (req) {
        this.requestMethod.set(req.method);
        this.requestUrl.set(req.url);
        this.requestHeaders.set(req.headers);
        this.requestBody.set(req.body);
      }
    });
  }

  onSend(): void {
    const currentRequest: ApiRequest = {
      id: this.request().id,
      method: this.requestMethod(),
      url: this.requestUrl(),
      headers: this.requestHeaders(),
      body: this.requestBody(),
      timestamp: Date.now()
    };
    this.sendRequest.emit(currentRequest);
  }

  setTab(tab: 'body' | 'headers'): void {
    this.activeTab.set(tab);
  }
}
