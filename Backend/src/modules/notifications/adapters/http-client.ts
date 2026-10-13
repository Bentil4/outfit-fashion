export const HTTP_CLIENT = Symbol('HTTP_CLIENT');

export interface JsonRequest {
  url: string;
  headers: Record<string, string>;
  body: unknown;
  timeoutMs: number;
}

export interface JsonResponse {
  status: number;
  body: unknown;
}

export interface HttpClient {
  postJson(request: JsonRequest): Promise<JsonResponse>;
}

export class FetchHttpClient implements HttpClient {
  async postJson({ url, headers, body, timeoutMs }: JsonRequest): Promise<JsonResponse> {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    return { status: response.status, body: await response.json().catch(() => undefined) };
  }
}
