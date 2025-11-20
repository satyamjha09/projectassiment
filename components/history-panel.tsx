
import { ApiRequest } from '../models/api.model';
import { memo } from 'react';

interface HistoryPanelProps {
  history: ApiRequest[];
  onLoadRequest: (request: ApiRequest) => void;
  onDeleteRequest: (id: string) => void;
  onClearHistory: () => void;
}

const methodClass = (method: string): string => {
  switch (method) {
    case 'GET': return 'text-sky-400';
    case 'POST': return 'text-green-400';
    case 'PUT': return 'text-yellow-400';
    case 'PATCH': return 'text-orange-400';
    case 'DELETE': return 'text-red-400';
    default: return 'text-slate-400';
  }
};

const HistoryPanelComponent = ({ history, onLoadRequest, onDeleteRequest, onClearHistory }: HistoryPanelProps) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center p-3 border-b border-base-300">
        <h2 className="text-lg font-bold">History</h2>
        <button
          onClick={onClearHistory}
          disabled={history.length === 0}
          className="text-sm text-slate-400 hover:text-red-500 disabled:text-slate-600 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Clear All
        </button>
      </div>

      <div className="flex-grow overflow-y-auto p-2">
        {history.length > 0 ? (
          <ul>
            {history.map((req) => (
              <li
                key={req.id}
                onClick={() => onLoadRequest(req)}
                className="mb-2 p-3 rounded-lg bg-base-100 hover:bg-base-300 cursor-pointer transition-colors duration-200 group"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-bold text-sm w-14 ${methodClass(req.method)}`}>{req.method}</span>
                      <span className="text-sm text-slate-300 break-all">{req.url}</span>
                    </div>
                    <div className="text-xs text-slate-500">{new Date(req.timestamp).toLocaleString()}</div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Prevent card click
                      onDeleteRequest(req.id);
                    }}
                    className="text-slate-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>Your request history will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(HistoryPanelComponent);
