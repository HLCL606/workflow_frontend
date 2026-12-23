import type { LucideIcon } from "lucide-react";
import {
  Bell,
  Boxes,
  KeyRound,
  LayoutGrid,
  Palette,
  Shield,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

export const SETTINGS_SECTION_IDS = [
  "account",
  "security",
  "canvas",
  "nodes",
  "providers",
  "api-keys",
  "members",
  "appearance",
  "notifications",
] as const;

export type SettingsSectionId = (typeof SETTINGS_SECTION_IDS)[number];

export interface SettingsSection {
  id: SettingsSectionId;
  label: string;
  description: string;
  icon: LucideIcon;
  keywords: string[];
}

export interface SettingsGroup {
  id: string;
  label: string;
  items: SettingsSection[];
}

/** 设置页左侧分组。个人账号是当前唯一有真实数据的分区，其余先放占位配置。 */
export const SETTINGS_GROUPS: SettingsGroup[] = [
  {
    id: "account",
    label: "账号",
    items: [
      {
        id: "account",
        label: "个人账号",
        description: "查看资料，改昵称和头像的入口已预留",
        icon: UserRound,
        keywords: ["账号", "昵称", "头像", "邮箱", "资料"],
      },
      {
        id: "security",
        label: "账号安全",
        description: "密码与登录保护",
        icon: Shield,
        keywords: ["密码", "安全", "登录"],
      },
    ],
  },
  {
    id: "canvas",
    label: "画布",
    items: [
      {
        id: "canvas",
        label: "画布偏好",
        description: "无限画布的网格、吸附和缩放",
        icon: LayoutGrid,
        keywords: ["画布", "网格", "缩放", "小地图"],
      },
      {
        id: "nodes",
        label: "节点默认",
        description: "新建节点时套用的默认行为",
        icon: Boxes,
        keywords: ["节点", "超时", "重试"],
      },
    ],
  },
  {
    id: "workspace",
    label: "工作空间",
    items: [
      {
        id: "providers",
        label: "模型供应商",
        description: "给 LLM 节点准备的模型接入",
        icon: Sparkles,
        keywords: ["模型", "供应商", "openai", "密钥"],
      },
      {
        id: "api-keys",
        label: "API 密钥",
        description: "外部调用工作流时使用的密钥",
        icon: KeyRound,
        keywords: ["api", "密钥", "token"],
      },
      {
        id: "members",
        label: "成员",
        description: "邀请同事一起编排流程",
        icon: Users,
        keywords: ["成员", "邀请", "协作"],
      },
    ],
  },
  {
    id: "preferences",
    label: "偏好",
    items: [
      {
        id: "appearance",
        label: "外观",
        description: "界面主题和语言",
        icon: Palette,
        keywords: ["外观", "主题", "白天", "黑夜", "深色", "浅色", "语言"],
      },
      {
        id: "notifications",
        label: "通知",
        description: "运行结果和协作提醒",
        icon: Bell,
        keywords: ["通知", "提醒", "邮件"],
      },
    ],
  },
];

export const SETTINGS_SECTIONS: SettingsSection[] = SETTINGS_GROUPS.flatMap(
  (group) => group.items
);

export function isSettingsSectionId(value: string): value is SettingsSectionId {
  return SETTINGS_SECTION_IDS.includes(value as SettingsSectionId);
}

export function getSettingsSection(id: SettingsSectionId): SettingsSection {
  const section = SETTINGS_SECTIONS.find((item) => item.id === id);
  if (!section) {
    throw new Error(`未知设置分区: ${id}`);
  }
  return section;
}
