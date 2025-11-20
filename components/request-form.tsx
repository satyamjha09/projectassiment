
import { useState, useEffect, memo } from 'react';
import { ApiRequest, HttpMethod } from '../models/api.model';

interface RequestFormProps {
  request: ApiRequest;
  onSendRequest: (request: ApiRequest) => void;
}

const methods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'];

const RequestFormComponent = ({ request, onSendRequest }: RequestFormProps) => {
  const [method, setMethod] = useState<HttpMethod>(request.method);
  const [url, setUrl] = useState(request.url);
  const [headers, setHeaders] = useState(request.headers);
  const [body, setBody] = useState(request.body);
  const [activeTab, setActiveTab] = useState<'body' | 'headers'>('headers');

  useEffect(() => {
    setMethod(request.method);
    setUrl(request.url);
    setHeaders(request.headers);
    setBody(request.body);
  }, [request]);

  const handleSend = () => {
    onSendRequest({
      ...request,
      method,
      url,
      headers,
      body,
      timestamp: Date.now(),
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* URL Bar and Send Button */}
      <div className="flex items-center p-2 gap-2 border-b border-base-300">
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as HttpMethod)}
          name="method"
          className="bg-base-300 text-base-content font-semibold rounded-md p-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {methods.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          name="url"
          placeholder="https://api.example.com/data"
          className="flex-grow bg-base-100 text-base-content p-2 rounded-md border border-base-300 focus:outline-none focus:ring-2 focus:ring-primary w-full"
        />
        <button onClick={handleSend} className="bg-primary hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-md flex items-center gap-2 transition-colors duration-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
          </svg>
          <span>Send</span>
        </button>
      </div>

      {/* Tabs for Body/Headers */}
      <div className="flex border-b border-base-300 px-2">
        <button onClick={() => setActiveTab('body')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'body' ? 'border-primary text-primary' : 'border-transparent'}`}>Body</button>
        <button onClick={() => setActiveTab('headers')} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'headers' ? 'border-primary text-primary' : 'border-transparent'}`}>Headers</button>
      </div>

      {/* Tab Content */}
      <div className="flex-grow p-2 overflow-auto">
        {activeTab === 'body' && (
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            name="body"
            placeholder='{ "key": "value" }'
            className="w-full h-full bg-base-100 text-base-content p-2 rounded-md border border-base-300 focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm resize-none"
          ></textarea>
        )}
        {activeTab === 'headers' && (
          <textarea
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
            name="headers"
            placeholder='{ "Authorization": "Bearer YOUR_TOKEN" }'
            className="w-full h-full bg-base-100 text-base-content p-2 rounded-md border border-base-300 focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm resize-none"
          ></textarea>
        )}
      </div>
    </div>
  );
};

export default memo(RequestFormComponent);
