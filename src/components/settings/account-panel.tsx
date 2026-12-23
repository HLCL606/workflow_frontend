"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/context";
import { getErrorMessage } from "@/lib/http/errors";
import { AVATAR_ACCEPT, validateAvatarFile, validateNickname } from "@/lib/validators/profile";
import { InfoRow, SectionShell, SettingRow, SettingsGroup } from "./section-shell";

/** 个人账号：展示资料。头像走直传 + 确认；改昵称接口还没接。 */
export function AccountPanel() {
  const { user, updateProfile, updateAvatar } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const serverName = user?.name ?? "";
  const [prevServerName, setPrevServerName] = useState(serverName);
  const [name, setName] = useState(serverName);
  const [nameError, setNameError] = useState<string>();

  if (serverName !== prevServerName) {
    setPrevServerName(serverName);
    setName(serverName);
  }

  const createdAt = user
    ? new Date(user.createdAt).toLocaleString("zh-CN", { hour12: false })
    : "-";
  const nameDirty = name.trim() !== (user?.name ?? "");

  async function handleSaveName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateNickname(name);
    setNameError(error);
    if (error) return;

    try {
      await updateProfile({ name: name.trim() });
    } catch (error) {
      toast.info(getErrorMessage(error, "修改昵称接口还没接，入口先留在这里"));
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const error = validateAvatarFile(file);
    if (error) {
      toast.error(error);
      return;
    }

    try {
      await updateAvatar(file);
      toast.success("头像已更新");
    } catch (error) {
      toast.error(getErrorMessage(error, "头像上传失败"));
    }
  }

  return (
    <SectionShell title="个人账号" description="这是设置里的一个分类。头像更换后会立即显示。">
      <SettingsGroup title="资料">
        <SettingRow label="头像" description="支持 JPG / PNG / WEBP，最大 2MB。">
          <button
            type="button"
            className="group relative size-14 overflow-hidden rounded-full bg-primary text-base font-semibold text-primary-foreground"
            onClick={() => fileInputRef.current?.click()}
            aria-label="更换头像"
          >
            <AvatarFace name={user?.name} email={user?.email} avatarUrl={user?.avatarUrl} />
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <Camera className="size-4" />
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={AVATAR_ACCEPT}
            className="hidden"
            onChange={handleAvatarChange}
          />
        </SettingRow>

        <form onSubmit={handleSaveName}>
          <SettingRow label="昵称" description="2-16 个字符。">
            <Field data-invalid={Boolean(nameError)} className="w-full sm:w-56">
              <div className="flex gap-2">
                <Input
                  id="display-name"
                  name="displayName"
                  value={name}
                  maxLength={16}
                  placeholder="2-16 个字符"
                  aria-invalid={Boolean(nameError)}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError(undefined);
                  }}
                />
                <Button type="submit" disabled={!nameDirty}>
                  保存
                </Button>
              </div>
              <FieldError>{nameError}</FieldError>
            </Field>
          </SettingRow>
        </form>
      </SettingsGroup>

      <SettingsGroup title="登录信息">
        <InfoRow label="邮箱" value={user?.email ?? "-"} />
        <InfoRow label="注册时间" value={createdAt} />
      </SettingsGroup>
    </SectionShell>
  );
}

function AvatarFace({
  name,
  email,
  avatarUrl,
}: {
  name?: string;
  email?: string;
  avatarUrl?: string;
}) {
  if (avatarUrl) {
    return <img src={avatarUrl} alt="" className="size-full object-cover" />;
  }

  const initial = (name ?? email ?? "?").slice(0, 1).toUpperCase();
  return <span className="flex size-full items-center justify-center">{initial}</span>;
}
