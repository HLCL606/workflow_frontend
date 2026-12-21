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
      },
      {
        id: "security",
        label: "账号安全",
        description: "密码与登录保护",
        icon: Shield,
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
      },
      {
        id: "nodes",
        label: "节点默认",
        description: "新建节点时套用的默认行为",
        icon: Boxes,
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
      },
      {
        id: "api-keys",
        label: "API 密钥",
        description: "外部调用工作流时使用的密钥",
        icon: KeyRound,
      },
      {
        id: "members",
        label: "成员",
        description: "邀请同事一起编排流程",
        icon: Users,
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
      },
      {
        id: "notifications",
        label: "通知",
        description: "运行结果和协作提醒",
        icon: Bell,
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
