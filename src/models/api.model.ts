
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';

export interface ApiRequest {
  id: string;
  method: HttpMethod;
  url: string;
  headers: string; // Stored as a JSON string for simplicity
  body: string; // Stored as a string, can be JSON or other content
  timestamp: number;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: any;
  time: number; // in milliseconds
  size: number; // in bytes
}
