
import { useState, useMemo, memo } from 'react';
import { ApiResponse } from '../models/api.model';

interface ResponseViewerProps {
  response: ApiResponse | null;
  loading: boolean;
  error: string | null;
}

const formatBytes = (bytes: number, decimals = 2): string => {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const ResponseViewerComponent = ({ response, loading, error }: ResponseViewerProps) => {
  const [activeTab, setActiveTab] = useState<'body' | 'headers'>('body');

  const prettyBody = useMemo(() => {
    const body = response?.body;
    if (body === null || body === undefined) return '';
    if (typeof body === 'object') {
      try {
        return JSON.stringify(body, null, 2);
      } catch (e) {
        return 'Error: Could not stringify response body.';
      }
    }
    return String(body);
  }, [response]);

  const prettyHeaders = useMemo(() => {
    const headers = response?.headers;
    if (!headers) return '';
    try {
      return JSON.stringify(headers, null, 2);
    } catch (e) {
      return 'Error: Could not stringify response headers.';
    }
  }, [response]);

  const statusClass = useMemo(() => {
    const status = response?.status ?? 0;
    if (status >= 200 && status < 300) return 'text-success';
    if (status >= 400 && status < 500) return 'text-warning';
    if (status >= 500 || status === 0) return 'text-error';
    return 'text-secondary';
  }, [response]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 h-full">
        <h3 className="font-bold text-lg text-error mb-2">Request Failed</h3>
        <pre className="bg-red-900/50 text-red-300 p-4 rounded-md text-sm whitespace-pre-wrap">{error}</pre>
      </div>
    );
  }
  
  if (response) {
    return (
        <div className="flex flex-col h-full">
            {/* Response Metadata */}
            <div className="flex items-center gap-4 p-2 text-sm border-b border-base-300 text-slate-400">
            <div className="font-semibold">Status: <span className={statusClass}>{response.status} {response.statusText}</span></div>
            <div className="font-semibold">Time: <span className="text-slate-200">{response.time}ms</span></div>
            <div className="font-semibold">Size: <span className="text-slate-200">{formatBytes(response.size)}</span></div>
            </div>
            {/* Tabs */}
            <div className="flex border-b border-base-300 px-2">
            <button onClick={() => setActiveTab('body')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'body' ? 'border-primary text-primary' : 'border-transparent'}`}>Body</button>
            <button onClick={() => setActiveTab('headers')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'headers' ? 'border-primary text-primary' : 'border-transparent'}`}>Headers</button>
            </div>
            {/* Tab Content */}
            <div className="flex-grow p-2 overflow-auto">
            <pre className="w-full h-full bg-transparent text-base-content p-2 rounded-md font-mono text-sm whitespace-pre-wrap">
                {activeTab === 'body' ? prettyBody : prettyHeaders}
            </pre>
            </div>
        </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-slate-500">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <p className="text-lg">Send a request to see the response here</p>
    </div>
  );
};

export default memo(ResponseViewerComponent);
