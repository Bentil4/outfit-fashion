import type {
  HttpClient,
  JsonRequest,
  JsonResponse,
} from '../../src/modules/notifications/adapters/http-client.js';

export class RecordingHttpClient implements HttpClient {
  readonly requests: JsonRequest[] = [];

  constructor(private readonly response: JsonResponse | Error = { status: 200, body: {} }) {}

  postJson(request: JsonRequest): Promise<JsonResponse> {
    this.requests.push(request);
    return this.response instanceof Error
      ? Promise.reject(this.response)
      : Promise.resolve(this.response);
  }
}
