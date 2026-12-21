import { tokenStorage } from "@/lib/auth/token";
import { ApiError } from "./errors";
import type { ApiEnvelope, RequestOptions } from "./types";

/**
 * 接口基地址。mock 模式下不会真的发请求，这个值无所谓；
 * 接真实后端时改成 .env.local 里的 NEXT_PUBLIC_API_BASE_URL 即可。
 */
const BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api").replace(/\/+$/, "");
const DEFAULT_TIMEOUT = 15_000;

/**
 * 登录态失效（401）的全局回调，由 AuthProvider 注册：
 * 清掉本地登录态并跳转到登录页，业务代码不用各自处理。
 */
let unauthorizedHandler: (() => void) | null = null;

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

function buildUrl(path: string, params?: RequestOptions["params"]) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const base = isAbsolute ? "" : BASE_URL;
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

  if (!params) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    search.append(key, String(value));
  }

  const query = search.toString();
  return query ? `${url}${url.includes("?") ? "&" : "?"}${query}` : url;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** HTTP 非 2xx：优先用后端给的 message，其次用状态码兜底文案 */
function toHttpError(status: number, payload: unknown): ApiError {
  const rawMessage = (payload as { message?: unknown } | null)?.message;
  const messageFromBody =
    typeof rawMessage === "string"
      ? rawMessage
      : Array.isArray(rawMessage)
        ? rawMessage.filter((item) => typeof item === "string").join("；")
        : "";

  const message =
    messageFromBody ||
    (typeof (payload as { error?: string } | null)?.error === "string" &&
      (payload as { error: string }).error) ||
    FALLBACK_MESSAGES[status] ||
    `请求失败（${status}）`;

  return new ApiError(message, { code: status, status, detail: payload });
}

const FALLBACK_MESSAGES: Record<number, string> = {
  400: "请求参数有误",
  401: "登录已过期，请重新登录",
  403: "没有权限执行该操作",
  404: "请求的接口不存在",
  409: "数据已存在",
  422: "提交的内容校验未通过",
  429: "操作太频繁，请稍后再试",
  500: "服务器开小差了，请稍后重试",
  502: "网关异常，请稍后重试",
  503: "服务暂时不可用，请稍后重试",
};

/**
 * 唯一的请求出口。所有接口最终都走这里：
 * 拼 URL → 带 token → 超时控制 → 解包统一响应体 → 归一化错误。
 */
let refreshing: Promise<boolean> | null = null;

/** 用 HttpOnly refresh cookie 换新的 accessToken。并发 401 共用同一次刷新。 */
export async function refreshAccessToken(): Promise<boolean> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const result = await request<{ accessToken: string }>("/auth/refresh", {
          method: "POST",
          auth: false,
          skipAuthRefresh: true,
        });
        if (!result?.accessToken) return false;
        tokenStorage.set(result.accessToken, tokenStorage.isPersistent());
        return true;
      } catch {
        return false;
      } finally {
        refreshing = null;
      }
    })();
  }
  return refreshing;
}

async function recoverFromUnauthorized<T>(
  path: string,
  options: RequestOptions,
  error: ApiError,
): Promise<T> {
  if (options.auth !== false && !options.skipAuthRefresh && error.isUnauthorized) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request(path, { ...options, skipAuthRefresh: true });
    }
    unauthorizedHandler?.();
  }
  throw error;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    params,
    body,
    timeout = DEFAULT_TIMEOUT,
    auth = true,
    raw = false,
    skipAuthRefresh = false,
    headers,
    ...rest
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const token = auth ? tokenStorage.get() : null;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      ...rest,
      method,
      signal: controller.signal,
      // 后端换成 Cookie 方案时，这一行就是关键
      credentials: "include",
      headers: {
        Accept: "application/json",
        // FormData 不能手动写 Content-Type，浏览器要自己带 multipart boundary
        ...(body === undefined || isFormData ? null : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : null),
        ...headers,
      },
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
  } catch (error) {
    const aborted = error instanceof DOMException && error.name === "AbortError";
    throw new ApiError(aborted ? "请求超时，请稍后重试" : "网络异常，请检查网络后重试", {
      code: 0,
      status: 0,
      detail: error,
    });
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  const payload = text ? parseJson(text) : null;

  if (!response.ok) {
    const error = toHttpError(response.status, payload);
    // 登录 / 注册本身也会返回 401/400，这时不能当成「登录态失效」踢去登录页
    // access 过期时先拿 refresh cookie 换新票，成功就重试原请求
    return recoverFromUnauthorized(path, { ...options, auth, skipAuthRefresh }, error);
  }

  // 空响应体（如 204）直接返回 null
  if (payload === null) return null as T;
  if (raw) return payload as T;

  // 统一响应体解包：有 code 字段就按约定处理，否则当成裸数据返回
  const envelope = payload as Partial<ApiEnvelope<T>>;
  if (typeof envelope.code !== "number") return payload as T;

  if (envelope.code !== 0) {
    const error = new ApiError(envelope.message || "请求失败", {
      code: envelope.code,
      status: response.status,
      detail: payload,
    });
    return recoverFromUnauthorized(path, { ...options, auth, skipAuthRefresh }, error);
  }

  return envelope.data as T;
}

export const http = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "POST", body }),

  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PUT", body }),

  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "PATCH", body }),

  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
