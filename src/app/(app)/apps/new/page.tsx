"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { appsApi } from "@/lib/api";
import { getErrorMessage } from "@/lib/http/errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const NEXT_STEPS = [
  { title: "空白画布", detail: "创建后会得到一张空草稿，里面先放开始节点。" },
  { title: "编排流程", detail: "之后在画布上补节点、连线，并保存每一次修改。" },
  { title: "运行与发布", detail: "流程跑通后再发布。现在先把应用本身建好。" },
];

export default function NewAppPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) return;

    setCreating(true);
    setError("");
    try {
      await appsApi.create({
        name: nextName,
        description: description.trim() || undefined,
      });
      router.replace("/apps");
    } catch (err) {
      setError(getErrorMessage(err, "创建失败"));
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-5 py-8 md:px-10 md:py-10">
      <div>
        <Link
          href="/apps"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          返回应用
        </Link>
        <h1 className="mt-4 text-[28px] font-semibold tracking-tight">新建应用</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          先给这条工作流一个清楚的名字。画布、节点和运行记录会在后续接上，创建完成后会回到应用列表。
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-lg bg-card p-5 md:p-6">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="app-name">名称</Label>
              <span className="text-xs text-muted-foreground">{name.trim().length}/50</span>
            </div>
            <Input
              id="app-name"
              value={name}
              maxLength={50}
              placeholder="例如：客服分流"
              onChange={(event) => setName(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">会出现在应用列表和之后的编排页标题里。</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="app-description">描述</Label>
              <span className="text-xs text-muted-foreground">{description.trim().length}/200</span>
            </div>
            <Textarea
              id="app-description"
              value={description}
              maxLength={200}
              placeholder="这条流程准备解决什么问题，可选"
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="rounded-md bg-muted/50 px-3 py-3">
            <p className="text-sm font-medium">类型</p>
            <p className="mt-1 text-sm text-muted-foreground">工作流。对话助手、工具流等类型以后再开放。</p>
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <div className="flex items-center gap-2">
            <Button type="submit" disabled={creating || !name.trim()}>
              {creating ? "创建中..." : "创建应用"}
            </Button>
            <Button type="button" variant="ghost" nativeButton={false} render={<Link href="/apps" />}>
              取消
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium">创建之后</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              现在还不会直接进入画布，但应用会按这条路径继续长出来。
            </p>
          </div>
          <ol className="flex flex-col gap-3">
            {NEXT_STEPS.map((step, index) => (
              <li key={step.title} className="rounded-lg bg-muted/40 px-4 py-3">
                <p className="text-xs text-muted-foreground">步骤 {index + 1}</p>
                <p className="mt-1 text-sm font-medium">{step.title}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.detail}</p>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </main>
  );
}
