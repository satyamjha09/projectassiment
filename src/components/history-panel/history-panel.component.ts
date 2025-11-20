
import { Component, ChangeDetectionStrategy, output, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HistoryService } from '../../services/history.service';
import { ApiRequest } from '../../models/api.model';

@Component({
  selector: 'app-history-panel',
  imports: [CommonModule, DatePipe],
  templateUrl: './history-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoryPanelComponent {
  historyService = inject(HistoryService);
  history = this.historyService.history;
  loadRequest = output<ApiRequest>();

  onLoadRequest(request: ApiRequest): void {
    this.loadRequest.emit(request);
  }

  onDeleteRequest(event: MouseEvent, id: string): void {
    event.stopPropagation(); // Prevent card click
    this.historyService.deleteRequest(id);
  }

  onClearHistory(): void {
    if (confirm('Are you sure you want to clear all history?')) {
      this.historyService.clearHistory();
    }
  }

  methodClass(method: string): string {
    switch (method) {
      case 'GET': return 'text-sky-400';
      case 'POST': return 'text-green-400';
      case 'PUT': return 'text-yellow-400';
      case 'PATCH': return 'text-orange-400';
      case 'DELETE': return 'text-red-400';
      default: return 'text-slate-400';
    }
  }
}
