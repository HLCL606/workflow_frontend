/**
 * accessToken 的存放位置。
 *
 * 目前后端还没写，先把 token 放在浏览器里最省事的一处：
 *   - 勾选「记住我」→ localStorage（关掉浏览器也还在）
 *   - 没勾 → sessionStorage（关掉标签页就没了）
 *
 * 将来后端下发 httpOnly Cookie 之后，这个文件里的三个方法都改成空实现，
 * 请求带上 credentials 就够了，其它代码不用动。
 */
const KEY = "wf.access_token";
const REMEMBER_KEY = "wf.remember_session";
const CREDENTIALS_KEY = "wf.remembered_credentials";

function hasWindow() {
  return typeof window !== "undefined";
}

export const tokenStorage = {
  get(): string | null {
    if (!hasWindow()) return null;
    return window.localStorage.getItem(KEY) ?? window.sessionStorage.getItem(KEY);
  },

  set(token: string, persist = true) {
    if (!hasWindow()) return;
    this.clear();
    const store = persist ? window.localStorage : window.sessionStorage;
    store.setItem(KEY, token);
    if (persist) window.localStorage.setItem(REMEMBER_KEY, "1");
    else window.localStorage.removeItem(REMEMBER_KEY);
  },

  clear() {
    if (!hasWindow()) return;
    window.localStorage.removeItem(KEY);
    window.sessionStorage.removeItem(KEY);
    window.localStorage.removeItem(REMEMBER_KEY);
  },

  /** 刷新 access 时写回原来的存储位置：记住我 → localStorage，否则 sessionStorage */
  isPersistent() {
    if (!hasWindow()) return true;
    return window.localStorage.getItem(REMEMBER_KEY) === "1" || Boolean(window.localStorage.getItem(KEY));
  },

  /** 关掉标签页后再打开：只有勾过「记住我」才尝试用 refresh cookie 恢复登录 */
  shouldRememberSession() {
    if (!hasWindow()) return false;
    return window.localStorage.getItem(REMEMBER_KEY) === "1";
  },
};

/** 登录页「记住我」回填。密码只存在本机，学习项目先这样做。 */
export const rememberedCredentials = {
  get(): { email: string; password: string } | null {
    if (!hasWindow()) return null;
    try {
      const raw = window.localStorage.getItem(CREDENTIALS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as { email?: unknown; password?: unknown };
      if (typeof parsed.email !== "string" || typeof parsed.password !== "string") return null;
      return { email: parsed.email, password: parsed.password };
    } catch {
      return null;
    }
  },

  set(email: string, password: string) {
    if (!hasWindow()) return;
    window.localStorage.setItem(CREDENTIALS_KEY, JSON.stringify({ email, password }));
  },

  clear() {
    if (!hasWindow()) return;
    window.localStorage.removeItem(CREDENTIALS_KEY);
  },
};
