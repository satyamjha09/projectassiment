
import { NextRequest, NextResponse } from 'next/server';
import { ApiRequest } from '../../../models/api.model';

// This function handles the proxied API requests.
export async function POST(request: NextRequest) {
  try {
    const {
      method,
      url,
      headers: headersString,
      body: bodyString,
    } = (await request.json()) as Omit<ApiRequest, 'id' | 'timestamp'>;

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400, statusText: 'Bad Request' }
      );
    }

    // Parse headers, defaulting to an empty object
    let headers: Record<string, string> = {};
    try {
      headers = JSON.parse(headersString || '{}');
    } catch (e) {
      return NextResponse.json(
        { error: 'Invalid JSON in headers' },
        { status: 400, statusText: 'Bad Request' }
      );
    }
    
    // Remove headers that should not be sent by the proxy
    const headersToSend = new Headers(headers);
    headersToSend.delete('host');
    headersToSend.delete('connection');
    
    // Determine the body content
    let body: BodyInit | null = null;
    if (method !== 'GET' && method !== 'HEAD' && bodyString) {
      body = bodyString;
    }
    
    const response = await fetch(url, {
      method,
      headers: headersToSend,
      body,
      redirect: 'follow', // Handle redirects
    });

    // Extract response headers into a plain object
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });
    
    // Attempt to parse body as JSON, otherwise return as text
    let responseBody: any;
    const contentType = response.headers.get('content-type') || '';
    const contentLength = response.headers.get('content-length');

    if (contentType.includes('application/json')) {
      try {
        responseBody = await response.json();
      } catch (e) {
        responseBody = await response.text();
      }
    } else {
      responseBody = await response.text();
    }
    
    const size = contentLength ? parseInt(contentLength, 10) : new TextEncoder().encode(JSON.stringify(responseBody)).length;

    // Return the fetched response to the client
    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      body: responseBody,
      size: size,
    });

  } catch (error: any) {
    console.error('Proxy Error:', error);
    return NextResponse.json(
      { error: error.message || 'An unknown proxy error occurred' },
      { status: 500, statusText: 'Internal Server Error' }
    );
  }
}
