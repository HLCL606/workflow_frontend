export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 16;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp";

const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function validateNickname(name: string): string | undefined {
  const value = name.trim();
  if (!value) return "请输入昵称";
  if (value.length < NICKNAME_MIN_LENGTH || value.length > NICKNAME_MAX_LENGTH) {
    return `昵称长度需在 ${NICKNAME_MIN_LENGTH}-${NICKNAME_MAX_LENGTH} 个字符之间`;
  }
  return undefined;
}

export function validateAvatarFile(file: File): string | undefined {
  if (!AVATAR_TYPES.has(file.type)) {
    return "头像只支持 JPG、PNG、WEBP";
  }
  if (file.size > AVATAR_MAX_BYTES) {
    return "头像不能超过 2MB";
  }
  return undefined;
}
