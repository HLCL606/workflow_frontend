"use client";

import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_CANVAS_PREFS,
  DEFAULT_NODE_PREFS,
  readCanvasPrefs,
  readNodePrefs,
  writeCanvasPrefs,
  writeNodePrefs,
  type CanvasPrefs,
  type NodePrefs,
} from "@/lib/settings/canvas-prefs";
import { EmptyState, SectionShell } from "./section-shell";

const ZOOM_OPTIONS: CanvasPrefs["defaultZoom"][] = [50, 75, 100, 125];
const TIMEOUT_OPTIONS: NodePrefs["defaultTimeoutSec"][] = [30, 60, 120];
const emptySubscribe = () => () => {};

let canvasSnapshot = DEFAULT_CANVAS_PREFS;
let canvasSnapshotKey = JSON.stringify(DEFAULT_CANVAS_PREFS);
let nodeSnapshot = DEFAULT_NODE_PREFS;
let nodeSnapshotKey = JSON.stringify(DEFAULT_NODE_PREFS);

function getCanvasSnapshot(): CanvasPrefs {
  const next = readCanvasPrefs();
  const key = JSON.stringify(next);
  if (key === canvasSnapshotKey) return canvasSnapshot;
  canvasSnapshotKey = key;
  canvasSnapshot = next;
  return canvasSnapshot;
}

function getNodeSnapshot(): NodePrefs {
  const next = readNodePrefs();
  const key = JSON.stringify(next);
  if (key === nodeSnapshotKey) return nodeSnapshot;
  nodeSnapshotKey = key;
  nodeSnapshot = next;
  return nodeSnapshot;
}

const PROVIDERS = [
  { name: "OpenAI", status: "未配置", hint: "GPT 系列，适合通用编排" },
  { name: "DeepSeek", status: "未配置", hint: "成本和推理表现比较均衡" },
  { name: "通义千问", status: "未配置", hint: "中文场景可优先接这个" },
];

export function SecurityPanel() {
  return (
    <SectionShell title="账号安全" description="密码修改和登录保护稍后接入，先把入口留好。">
      <Card>
        <CardHeader>
          <CardTitle>修改密码</CardTitle>
          <CardDescription>当前后端还没有改密接口，表单先禁用。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="current-password">当前密码</FieldLabel>
            <Input id="current-password" type="password" disabled placeholder="暂不可用" />
          </Field>
          <Field>
            <FieldLabel htmlFor="next-password">新密码</FieldLabel>
            <Input id="next-password" type="password" disabled placeholder="暂不可用" />
          </Field>
          <Button disabled className="w-fit">
            保存新密码
          </Button>
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function CanvasPanel() {
  const stored = useSyncExternalStore(emptySubscribe, getCanvasSnapshot, () => DEFAULT_CANVAS_PREFS);
  const [draft, setDraft] = useState<CanvasPrefs | null>(null);
  const prefs = draft ?? stored;

  function update(patch: Partial<CanvasPrefs>) {
    const next = { ...prefs, ...patch };
    writeCanvasPrefs(next);
    setDraft(next);
  }

  return (
    <SectionShell
      title="画布偏好"
      description="这些选项会作用在后面的无限画布上。现在先存在浏览器本地。"
    >
      <Card>
        <CardHeader>
          <CardTitle>视口与辅助线</CardTitle>
          <CardDescription>接近 Dify 编排页的默认习惯：网格、吸附、小地图。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <ToggleRow
            id="show-grid"
            label="显示网格"
            description="在无限画布背景上铺点阵，方便对齐节点。"
            checked={prefs.showGrid}
            onCheckedChange={(checked) => update({ showGrid: checked })}
          />
          <ToggleRow
            id="snap-to-grid"
            label="吸附网格"
            description="拖动节点时自动贴到最近的网格点。"
            checked={prefs.snapToGrid}
            onCheckedChange={(checked) => update({ snapToGrid: checked })}
          />
          <ToggleRow
            id="show-minimap"
            label="显示小地图"
            description="右下角预览整张画布，节点变多后更好定位。"
            checked={prefs.showMinimap}
            onCheckedChange={(checked) => update({ showMinimap: checked })}
          />

          <Field>
            <FieldLabel>默认缩放</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {ZOOM_OPTIONS.map((zoom) => (
                <Button
                  key={zoom}
                  type="button"
                  size="sm"
                  variant={prefs.defaultZoom === zoom ? "default" : "outline"}
                  onClick={() => update({ defaultZoom: zoom })}
                >
                  {zoom}%
                </Button>
              ))}
            </div>
            <FieldDescription>打开编排页时的初始缩放比例。</FieldDescription>
          </Field>
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function NodesPanel() {
  const stored = useSyncExternalStore(emptySubscribe, getNodeSnapshot, () => DEFAULT_NODE_PREFS);
  const [draft, setDraft] = useState<NodePrefs | null>(null);
  const prefs = draft ?? stored;

  function update(patch: Partial<NodePrefs>) {
    const next = { ...prefs, ...patch };
    writeNodePrefs(next);
    setDraft(next);
  }

  return (
    <SectionShell title="节点默认" description="新建节点时套用这些默认值，单个节点以后仍可单独改。">
      <Card>
        <CardHeader>
          <CardTitle>运行策略</CardTitle>
          <CardDescription>先覆盖超时、失败重试和出错是否继续往下走。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel>默认超时</FieldLabel>
            <div className="flex flex-wrap gap-2">
              {TIMEOUT_OPTIONS.map((seconds) => (
                <Button
                  key={seconds}
                  type="button"
                  size="sm"
                  variant={prefs.defaultTimeoutSec === seconds ? "default" : "outline"}
                  onClick={() => update({ defaultTimeoutSec: seconds })}
                >
                  {seconds} 秒
                </Button>
              ))}
            </div>
          </Field>

          <ToggleRow
            id="retry-on-failure"
            label="失败后自动重试一次"
            description="适合偶发的模型超时或网络抖动。"
            checked={prefs.retryOnFailure}
            onCheckedChange={(checked) => update({ retryOnFailure: checked })}
          />
          <ToggleRow
            id="continue-on-error"
            label="节点失败后继续执行下游"
            description="关闭时，当前节点失败会停住整条流程。"
            checked={prefs.continueOnError}
            onCheckedChange={(checked) => update({ continueOnError: checked })}
          />
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function ProvidersPanel() {
  return (
    <SectionShell title="模型供应商" description="LLM 节点会从这里读取可用模型。接入能力还没做，先列出常见供应商。">
      <div className="flex flex-col gap-3">
        {PROVIDERS.map((provider) => (
          <Card key={provider.name} size="sm">
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>{provider.name}</CardTitle>
                  <CardDescription>{provider.hint}</CardDescription>
                </div>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {provider.status}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.info(`${provider.name} 的接入还没做`)}
              >
                配置密钥
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </SectionShell>
  );
}

export function ApiKeysPanel() {
  return (
    <SectionShell title="API 密钥" description="给外部系统调用已发布工作流时使用。">
      <EmptyState
        title="还没有 API 密钥"
        description="工作流发布和调用接口就绪后，可以在这里创建、复制和吊销密钥。"
      />
    </SectionShell>
  );
}

export function MembersPanel() {
  return (
    <SectionShell title="成员" description="工作空间还是单人使用，邀请协作以后再开。">
      <EmptyState title="暂时没有其他成员" description="当前账号就是这个工作空间的唯一成员。" />
    </SectionShell>
  );
}

export function AppearancePanel() {
  return (
    <SectionShell title="外观" description="主题切换还没接，当前固定为浅色界面。">
      <Card>
        <CardHeader>
          <CardTitle>显示</CardTitle>
          <CardDescription>语言先固定为简体中文。</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Field>
            <FieldLabel>主题</FieldLabel>
            <div className="flex flex-wrap gap-2">
              <Button size="sm">浅色</Button>
              <Button size="sm" variant="outline" disabled>
                深色
              </Button>
              <Button size="sm" variant="outline" disabled>
                跟随系统
              </Button>
            </div>
          </Field>
          <Field>
            <FieldLabel htmlFor="locale">语言</FieldLabel>
            <Input id="locale" value="简体中文" disabled />
          </Field>
        </CardContent>
      </Card>
    </SectionShell>
  );
}

export function NotificationsPanel() {
  return (
    <SectionShell title="通知" description="运行完成、失败和成员动态的提醒渠道。">
      <EmptyState
        title="通知还没接通"
        description="等运行记录和协作能力做好后，再在这里开关邮件或站内提醒。"
      />
    </SectionShell>
  );
}

function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border px-3 py-3">
      <div className="min-w-0">
        <Label htmlFor={id}>{label}</Label>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
    </div>
  );
}
