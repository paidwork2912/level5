import { appConfig } from "../../config/env";
import { ApiError } from "./ApiError";

/** Send a JSON request through the shared API boundary. */
export async function apiRequest(path, { signal, headers = {}, ...options } = {}) {
  const normalizedPath = String(path).replace(/^\/+/, "");
  let response;

  try {
    response = await fetch(`${appConfig.apiBaseUrl}/${normalizedPath}`, {
      ...options,
      signal,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new ApiError("The service could not be reached.", { cause });
  }

  const contentType = response.headers.get("content-type") || "";
  let data = null;
  try {
    data = response.status === 204 ? null : contentType.includes("json")
      ? await response.json()
      : await response.text();
  } catch (cause) {
    throw new ApiError("The service returned an unreadable response.", {
      status: response.status,
      cause,
    });
  }

  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed (${response.status}).`, {
      status: response.status,
      data,
    });
  }
  return data;
}
