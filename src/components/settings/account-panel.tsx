"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/context";
import { getErrorMessage } from "@/lib/http/errors";
import { AVATAR_ACCEPT, validateAvatarFile, validateNickname } from "@/lib/validators/profile";
import { InfoRow, SectionShell } from "./section-shell";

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
    <SectionShell title="个人账号" description="查看当前登录身份。更换头像后会立即显示新图。">
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="group relative size-16 shrink-0 overflow-hidden rounded-full bg-neutral-950 text-lg font-semibold text-white"
              onClick={() => fileInputRef.current?.click()}
              aria-label="更换头像"
            >
              <AvatarFace name={user?.name} email={user?.email} avatarUrl={user?.avatarUrl} />
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="size-4" />
              </span>
            </button>

            <div className="min-w-0 flex-1">
              <CardTitle className="truncate">{user?.name ?? "-"}</CardTitle>
              <CardDescription className="truncate">{user?.email ?? "-"}</CardDescription>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  更换头像
                </Button>
                <span className="text-xs text-muted-foreground">支持 JPG / PNG / WEBP，最大 2MB</span>
              </div>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={AVATAR_ACCEPT}
            className="hidden"
            onChange={handleAvatarChange}
          />
        </CardHeader>

        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSaveName}>
            <Field data-invalid={Boolean(nameError)}>
              <FieldLabel htmlFor="display-name">昵称</FieldLabel>
              <div className="flex flex-col gap-2 sm:flex-row">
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
                <Button type="submit" disabled={!nameDirty} className="sm:w-24">
                  保存
                </Button>
              </div>
              <FieldError>{nameError}</FieldError>
            </Field>
          </form>

          <div className="mt-2">
            <InfoRow label="邮箱" value={user?.email ?? "-"} />
            <InfoRow label="注册时间" value={createdAt} />
          </div>
        </CardContent>
      </Card>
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
