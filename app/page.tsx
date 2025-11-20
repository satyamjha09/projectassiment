
'use client';

import { useState, useEffect, useCallback } from 'react';
import { ApiRequest, ApiResponse } from '../models/api.model';
import * as HistoryManager from '../lib/history';
import RequestFormComponent from '../components/request-form';
import ResponseViewerComponent from '../components/response-viewer';
import HistoryPanelComponent from '../components/history-panel';

export default function Home() {
  const [history, setHistory] = useState<ApiRequest[]>([]);
  const [currentRequest, setCurrentRequest] = useState<ApiRequest>({
    id: crypto.randomUUID(),
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/todos/1',
    headers: '{}',
    body: '',
    timestamp: Date.now(),
  });
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setHistory(HistoryManager.loadHistoryFromStorage());
  }, []);

  const handleSendRequest = useCallback(async (request: ApiRequest) => {
    setLoading(true);
    setResponse(null);
    setError(null);
    setCurrentRequest(request);

    const startTime = performance.now();

    try {
      const res = await fetch('/api/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);
      
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `${res.status} ${res.statusText}`);
      }

      setResponse({ ...data, time: duration });
      
      const newHistory = HistoryManager.saveRequest(history, request);
      setHistory(newHistory);
      
    } catch (e: any) {
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);
      setError(e.message || 'An unknown error occurred.');
      setResponse({
        status: 0,
        statusText: 'Request Failed',
        headers: {},
        body: { error: e.message },
        time: duration,
        size: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [history]);

  const handleLoadFromHistory = useCallback((request: ApiRequest) => {
    setCurrentRequest(request);
    setResponse(null);
    setError(null);
  }, []);
  
  const handleDeleteFromHistory = useCallback((id: string) => {
      const newHistory = HistoryManager.deleteRequest(history, id);
      setHistory(newHistory);
  }, [history]);

  const handleClearHistory = useCallback(() => {
    if (confirm('Are you sure you want to clear all history?')) {
        const newHistory = HistoryManager.clearHistory();
        setHistory(newHistory);
    }
  }, []);

  return (
    <main className="h-screen w-screen grid grid-cols-12 grid-rows-6 gap-2 p-2 font-sans overflow-hidden">
      {/* Header */}
      <header className="col-span-12 row-span-1 flex items-center justify-between bg-base-200 rounded-lg p-4 shadow-lg">
        <div className="flex items-center gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-primary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <h1 className="text-2xl font-bold text-slate-100">Next.js REST Client</h1>
        </div>
        <span className="text-sm text-slate-400">A Postman-like API tool</span>
      </header>

      {/* History Panel */}
      <aside className="col-span-3 row-span-5 bg-base-200 rounded-lg shadow-lg overflow-hidden">
        <HistoryPanelComponent 
          history={history}
          onLoadRequest={handleLoadFromHistory}
          onDeleteRequest={handleDeleteFromHistory}
          onClearHistory={handleClearHistory}
        />
      </aside>

      {/* Request and Response Section */}
      <section className="col-span-9 row-span-5 grid grid-rows-2 gap-2">
        {/* Request Form */}
        <div className="row-span-1 bg-base-200 rounded-lg shadow-lg overflow-hidden">
          <RequestFormComponent
            request={currentRequest}
            onSendRequest={handleSendRequest}
          />
        </div>

        {/* Response Viewer */}
        <div className="row-span-1 bg-base-200 rounded-lg shadow-lg overflow-hidden">
          <ResponseViewerComponent
            response={response}
            loading={loading}
            error={error}
          />
        </div>
      </section>
    </main>
  );
}
