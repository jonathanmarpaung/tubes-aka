const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/+$/, "");

type RequestOptions = RequestInit & {
  timeoutMs?: number;
};

export class ApiRequestError extends Error {
  readonly statusCode?: number;
  readonly outcomeUnknown: boolean;

  constructor(
    message: string,
    options: { statusCode?: number; outcomeUnknown?: boolean } = {},
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.statusCode = options.statusCode;
    this.outcomeUnknown = options.outcomeUnknown ?? false;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { timeoutMs = 30_000, signal: externalSignal, ...requestOptions } = options;
  const controller = new AbortController();
  let didTimeout = false;

  const timeout = window.setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, timeoutMs);

  const abortFromExternal = () => controller.abort(externalSignal?.reason);

  if (externalSignal?.aborted) {
    abortFromExternal();
  } else {
    externalSignal?.addEventListener("abort", abortFromExternal, { once: true });
  }

  try {
    const headers = new Headers(requestOptions.headers);
    headers.set("Accept", "application/json");
    if (requestOptions.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      signal: controller.signal,
      headers,
    });

    const rawBody = await response.text();
    let payload: unknown;

    try {
      payload = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      throw new ApiRequestError(
        `Server mengirim response yang bukan JSON (HTTP ${response.status}).`,
        { statusCode: response.status },
      );
    }

    if (!response.ok) {
      const message =
        typeof payload === "object" && payload !== null && "message" in payload
          ? String(payload.message)
          : `Request gagal dengan HTTP ${response.status}.`;
      throw new ApiRequestError(message, {
        statusCode: response.status,
        outcomeUnknown: response.status >= 500,
      });
    }

    return payload as T;
  } catch (cause) {
    if (cause instanceof ApiRequestError) {
      throw cause;
    }

    if (didTimeout) {
      throw new ApiRequestError(
        `Request melewati batas waktu ${Math.round(timeoutMs / 1000)} detik. Status operasi di server belum dapat dipastikan.`,
        { outcomeUnknown: true },
      );
    }

    if (externalSignal?.aborted) {
      throw new DOMException("Operasi dibatalkan.", "AbortError");
    }

    throw new ApiRequestError(
      "Tidak dapat menghubungi API server. Periksa server C++ dan konfigurasi alamat API.",
      { outcomeUnknown: true },
    );
  } finally {
    window.clearTimeout(timeout);
    externalSignal?.removeEventListener("abort", abortFromExternal);
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
