"use client";

import { useState, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
import { EmptyState, SectionShell, SettingRow, SettingsGroup } from "./section-shell";
import { cn } from "@/lib/utils";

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

const THEME_OPTIONS = [
  { value: "light", label: "白天", icon: Sun },
  { value: "dark", label: "黑夜", icon: Moon },
  { value: "system", label: "跟随系统", icon: Monitor },
] as const;

export function SecurityPanel() {
  return (
    <SectionShell title="账号安全" description="密码修改和登录保护稍后接入，先把入口留好。">
      <SettingsGroup title="密码">
        <SettingRow label="当前密码" description="改密接口还没接，表单先禁用。">
          <Input type="password" disabled placeholder="暂不可用" />
        </SettingRow>
        <SettingRow label="新密码">
          <Input type="password" disabled placeholder="暂不可用" />
        </SettingRow>
        <div className="pt-2">
          <Button disabled>保存新密码</Button>
        </div>
      </SettingsGroup>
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
    <SectionShell title="画布偏好" description="这些选项会作用在后面的无限画布上。现在先存在浏览器本地。">
      <SettingsGroup title="视口与辅助线">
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
        <SettingRow label="默认缩放" description="打开编排页时的初始缩放比例。">
          <div className="flex flex-wrap justify-end gap-1.5">
            {ZOOM_OPTIONS.map((zoom) => (
              <ChoiceChip
                key={zoom}
                active={prefs.defaultZoom === zoom}
                onClick={() => update({ defaultZoom: zoom })}
              >
                {zoom}%
              </ChoiceChip>
            ))}
          </div>
        </SettingRow>
      </SettingsGroup>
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
      <SettingsGroup title="运行策略">
        <SettingRow label="默认超时" description="单个节点最长等待时间。">
          <div className="flex flex-wrap justify-end gap-1.5">
            {TIMEOUT_OPTIONS.map((seconds) => (
              <ChoiceChip
                key={seconds}
                active={prefs.defaultTimeoutSec === seconds}
                onClick={() => update({ defaultTimeoutSec: seconds })}
              >
                {seconds} 秒
              </ChoiceChip>
            ))}
          </div>
        </SettingRow>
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
      </SettingsGroup>
    </SectionShell>
  );
}

export function ProvidersPanel() {
  return (
    <SectionShell title="模型供应商" description="LLM 节点会从这里读取可用模型。接入能力还没做，先列出常见供应商。">
      <SettingsGroup>
        {PROVIDERS.map((provider) => (
          <SettingRow key={provider.name} label={provider.name} description={provider.hint}>
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-muted-foreground">{provider.status}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.info(`${provider.name} 的接入还没做`)}
              >
                配置密钥
              </Button>
            </div>
          </SettingRow>
        ))}
      </SettingsGroup>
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
  const { theme, setTheme } = useTheme();

  return (
    <SectionShell title="外观" description="主题和语言放在这里。白天、黑夜都可以随时切换。">
      <SettingsGroup title="显示">
        <SettingRow label="主题" description="选择白天、黑夜，或跟随系统外观。">
          <div className="flex flex-wrap justify-end gap-1.5">
            {THEME_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition-colors duration-200",
                    active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/70"
                  )}
                >
                  <Icon className="size-3.5" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </SettingRow>
        <SettingRow label="语言" description="当前先固定为简体中文。">
          <Input value="简体中文" disabled className="sm:w-40" />
        </SettingRow>
      </SettingsGroup>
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
    <SettingRow label={label} description={description}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
      />
    </SettingRow>
  );
}

function ChoiceChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-md px-2.5 py-1 text-xs transition-colors duration-200",
        active ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:bg-muted/70"
      )}
    >
      {children}
    </button>
  );
}
