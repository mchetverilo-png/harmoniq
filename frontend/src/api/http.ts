export class ApiError extends Error {
  readonly status: number;
  /** Помилки окремих полів форми. */
  readonly errors: Record<string, string>;

  constructor(
    status: number,
    message: string,
    errors: Record<string, string> = {},
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: FormData | object;
  signal?: AbortSignal;
}

interface ErrorBody {
  message?: string;
  errors?: Record<string, string>;
}

/** Запит до API. На помилку сервера або мережі кидає ApiError. */
export async function request<T = void>(
  path: string,
  { method = 'GET', body, signal }: RequestOptions = {},
): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      body: isForm || !body ? body : JSON.stringify(body),
      // для форми з файлом заголовок ставить сам браузер
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : {},
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(0, 'No connection to the server. Please try again');
  }

  if (!response.ok) {
    const { message, errors } = await response
      .json()
      .then((data: ErrorBody) => data)
      .catch((): ErrorBody => ({}));
    throw new ApiError(
      response.status,
      // текст 5xx читачу нічого не скаже
      response.status < 500 && message
        ? message
        : 'Something went wrong. Please try again later',
      errors,
    );
  }

  return (response.status === 204 ? undefined : await response.json()) as T;
}
