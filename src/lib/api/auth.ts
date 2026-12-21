import { http } from "@/lib/http/client";
import { ApiError } from "@/lib/http/errors";

/* ------------------------------------------------------------------ *
 * 领域模型
 * ------------------------------------------------------------------ */

export interface User {
  id: string;
  name: string;
  email: string;
  /** 头像地址，没有就用姓名首字母占位 */
  avatarUrl?: string;
  createdAt: string;
  /** 本次直传成功后的对象 key，仅测试期用来提示；/me 接上后可删 */
  uploadedAvatarKey?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  name: string;
}

/** 登录 / 注册成功后的返回 */
export interface AuthSession {
  token: string;
  user: User;
}

/* ------------------------------------------------------------------ *
 * 接口契约
 *
 * 页面和 AuthProvider 只依赖这个 interface。
 * mock / 真实后端只是它的两份实现，替换时页面代码一行都不用改。
 * ------------------------------------------------------------------ */

export interface AuthApi {
  login(payload: LoginPayload): Promise<AuthSession>;
  register(payload: RegisterPayload): Promise<AuthSession>;
  /** 用当前 token 换用户信息，用于刷新页面后恢复登录态 */
  me(): Promise<User>;
  logout(): Promise<void>;
  /** 预留：改昵称。接口就绪后在实现里补请求即可 */
  updateProfile(payload: UpdateProfilePayload): Promise<User>;
  /** 预留：改头像。接口就绪后在实现里补请求即可 */
  updateAvatar(file: File): Promise<User>;
}

/* ------------------------------------------------------------------ *
 * 后端实际返回的形状
 *
 * POST /auth/login     { email, password } -> { accessToken, user: { email } }
 * POST /auth/register  { email, password } -> { id, email, createdAt }
 * GET  /auth/me        Bearer              -> { id, email, displayName, avatarReadUrl, createdAt, ... }
 * POST /auth/logout                        -> { message }
 *
 * 改昵称 / 改头像的接口还没做，页面先走下面的预留实现。
 * ------------------------------------------------------------------ */

interface BackendLoginResponse {
  accessToken: string;
  user: { email: string };
}

interface BackendMeResponse {
  id: string;
  email: string;
  displayName: string | null;
  avatarReadUrl?: string | null;
  createdAt: string;
}

interface AvatarUploadTicket {
  host: string;
  key: string;
  policy: string;
  xOssSignatureVersion: string;
  xOssCredential: string;
  xOssDate: string;
  xOssSignature: string;
  successActionStatus: string;
  contentType: string;
}

/** 优先 displayName，没有就用邮箱前缀给界面展示 */
function toUser(profile: BackendMeResponse): User {
  const fallbackName = profile.email.split("@")[0] || profile.email;
  return {
    id: profile.id,
    name: profile.displayName?.trim() || fallbackName,
    email: profile.email,
    avatarUrl: profile.avatarReadUrl?.trim() || undefined,
    createdAt: profile.createdAt,
  };
}

/** 登录成功后再拉一次 /auth/me，把页面需要的 id / 昵称 / 注册时间补齐 */
async function fetchProfile(accessToken: string): Promise<User> {
  const profile = await http.get<BackendMeResponse>("/auth/me", {
    auth: false,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return toUser(profile);
}

function reservedApi(feature: string): never {
  throw new ApiError(`${feature}接口还没接，入口先留在这里`, { code: 501, status: 501 });
}

/* ------------------------------------------------------------------ *
 * 真实后端实现
 * ------------------------------------------------------------------ */

export const httpAuthApi: AuthApi = {
  async login(payload) {
    const result = await http.post<BackendLoginResponse>("/auth/login", payload, { auth: false });
    return {
      token: result.accessToken,
      user: await fetchProfile(result.accessToken),
    };
  },

  async register(payload) {
    // 后端注册只收 email / password，成功后不签发 token；按现有页面流程再登录一次
    await http.post(
      "/auth/register",
      { email: payload.email, password: payload.password },
      { auth: false }
    );
    return httpAuthApi.login({ email: payload.email, password: payload.password });
  },

  async me() {
    return toUser(await http.get<BackendMeResponse>("/auth/me"));
  },

  async logout() {
    await http.post("/auth/logout");
  },

  async updateProfile() {
    reservedApi("修改昵称");
  },

  async updateAvatar(file) {
    const ticket = await http.post<AvatarUploadTicket>("/files/avatar-upload-ticket", {
      contentType: file.type,
    });

    const form = new FormData();
    form.append("key", ticket.key);
    form.append("policy", ticket.policy);
    form.append("x-oss-signature-version", ticket.xOssSignatureVersion);
    form.append("x-oss-credential", ticket.xOssCredential);
    form.append("x-oss-date", ticket.xOssDate);
    form.append("x-oss-signature", ticket.xOssSignature);
    form.append("success_action_status", ticket.successActionStatus);
    form.append("Content-Type", ticket.contentType);
    form.append("file", file);

    const ossResponse = await fetch(ticket.host, {
      method: "POST",
      body: form,
    });

    if (!ossResponse.ok) {
      const detail = await ossResponse.text();
      throw new ApiError(readOssError(detail) || `OSS 上传失败（${ossResponse.status}）`, {
        code: ossResponse.status,
        status: ossResponse.status,
        detail,
      });
    }

    const confirmed = await http.post<{ avatarKey: string }>("/files/avatar", {
      key: ticket.key,
    });

    return { ...(await httpAuthApi.me()), uploadedAvatarKey: confirmed.avatarKey };
  },
};

function readOssError(xml: string): string {
  const code = xml.match(/<Code>([^<]+)<\/Code>/)?.[1];
  const message = xml.match(/<Message>([^<]+)<\/Message>/)?.[1];
  if (code && message) return `${code}: ${message}`;
  return message || code || xml.trim();
}
