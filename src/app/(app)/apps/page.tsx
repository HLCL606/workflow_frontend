"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MoreHorizontal, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { appsApi, type WorkflowApp } from "@/lib/api";
import { getErrorMessage } from "@/lib/http/errors";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AppsPage() {
  const [apps, setApps] = useState<WorkflowApp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [editingApp, setEditingApp] = useState<WorkflowApp | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingApp, setDeletingApp] = useState<WorkflowApp | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function loadApps() {
    setLoading(true);
    setError("");
    try {
      setApps(await appsApi.list());
    } catch (err) {
      setError(getErrorMessage(err, "加载应用失败"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadApps();
  }, []);

  const visibleApps = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return apps;
    return apps.filter((app) =>
      `${app.name} ${app.description ?? ""}`.toLowerCase().includes(keyword)
    );
  }, [apps, query]);

  function openRename(app: WorkflowApp) {
    setEditingApp(app);
    setEditingName(app.name);
    setEditingDescription(app.description ?? "");
  }

  async function handleRename() {
    if (!editingApp) return;
    const nextName = editingName.trim();
    if (!nextName) return;
    setSaving(true);
    setError("");
    try {
      await appsApi.update(editingApp.id, {
        name: nextName,
        description: editingDescription.trim() || null,
      });
      setEditingApp(null);
      await loadApps();
    } catch (err) {
      setError(getErrorMessage(err, "保存失败"));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingApp) return;
    setDeleting(true);
    setError("");
    try {
      await appsApi.remove(deletingApp.id);
      setDeletingApp(null);
      await loadApps();
    } catch (err) {
      setError(getErrorMessage(err, "删除失败"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 md:px-10 md:py-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">工作空间</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight">应用</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            每个应用对应一条工作流。先从列表进入，编排画布会在下一步接上。
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索应用"
              className="h-9 bg-card pl-8"
            />
          </div>
          <Button nativeButton={false} render={<Link href="/apps/new" />} className="h-9 px-3">
            <Plus className="size-4" />
            新建应用
          </Button>
        </div>
      </div>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">加载中...</p>
      ) : visibleApps.length === 0 ? (
        <div className="flex min-h-56 flex-col items-start justify-center rounded-lg bg-muted/35 px-6 py-10">
          <p className="font-medium">{apps.length === 0 ? "还没有应用" : "没有匹配的应用"}</p>
          <p className="mt-1 max-w-md text-sm leading-6 text-muted-foreground">
            {apps.length === 0
              ? "新建会进入单独页面，先写名称和用途，再回到这里管理。"
              : "换个关键词试试。"}
          </p>
          {apps.length === 0 ? (
            <Button nativeButton={false} render={<Link href="/apps/new" />} className="mt-5">
              <Plus className="size-4" />
              新建应用
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleApps.map((app) => (
            <article
              key={app.id}
              className="group relative flex min-h-44 flex-col rounded-lg bg-card p-4 transition-colors duration-200 hover:bg-muted/40"
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toast.message("编排画布稍后开放")}
                  className="flex min-w-0 flex-1 items-start gap-3 text-left"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-sm font-medium text-primary">
                    {app.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0">
                    <h2 className="truncate text-sm font-medium tracking-tight">{app.name}</h2>
                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {app.description || "暂无描述"}
                    </p>
                  </span>
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${app.name} 的更多操作`}
                        className="opacity-70 transition-opacity duration-200 group-hover:opacity-100"
                      />
                    }
                  >
                    <MoreHorizontal className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => toast.message("编排画布稍后开放")}>
                      打开
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openRename(app)}>编辑信息</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" onClick={() => setDeletingApp(app)}>
                      删除
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="mt-auto pt-6 text-xs text-muted-foreground">
                更新于 {new Date(app.updatedAt).toLocaleString("zh-CN", { hour12: false })}
              </p>
            </article>
          ))}
        </div>
      )}

      <Dialog open={Boolean(editingApp)} onOpenChange={(open) => !open && setEditingApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>编辑应用</DialogTitle>
            <DialogDescription>修改名称和描述。这些信息会出现在应用列表里。</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-app-name">名称</Label>
              <Input
                id="edit-app-name"
                value={editingName}
                maxLength={50}
                onChange={(event) => setEditingName(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-app-description">描述</Label>
              <Textarea
                id="edit-app-description"
                value={editingDescription}
                maxLength={200}
                onChange={(event) => setEditingDescription(event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setEditingApp(null)}>
              取消
            </Button>
            <Button type="button" disabled={saving || !editingName.trim()} onClick={() => void handleRename()}>
              {saving ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deletingApp)} onOpenChange={(open) => !open && setDeletingApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除应用</DialogTitle>
            <DialogDescription>
              确定删除「{deletingApp?.name}」吗？删除后列表里不再显示，草稿也会一起收起。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setDeletingApp(null)}>
              取消
            </Button>
            <Button type="button" variant="destructive" disabled={deleting} onClick={() => void handleDelete()}>
              {deleting ? "删除中..." : "删除"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
