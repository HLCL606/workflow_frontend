"use client";

import { AccountPanel } from "./account-panel";
import {
  ApiKeysPanel,
  AppearancePanel,
  CanvasPanel,
  MembersPanel,
  NodesPanel,
  NotificationsPanel,
  ProvidersPanel,
  SecurityPanel,
} from "./preference-panels";
import type { SettingsSectionId } from "@/lib/settings/sections";

/** 按左侧选中的分区渲染右侧内容 */
export function SettingsSectionView({ section }: { section: SettingsSectionId }) {
  return <div className="animate-in fade-in duration-200">{renderSection(section)}</div>;
}

function renderSection(section: SettingsSectionId) {
  switch (section) {
    case "account":
      return <AccountPanel />;
    case "security":
      return <SecurityPanel />;
    case "canvas":
      return <CanvasPanel />;
    case "nodes":
      return <NodesPanel />;
    case "providers":
      return <ProvidersPanel />;
    case "api-keys":
      return <ApiKeysPanel />;
    case "members":
      return <MembersPanel />;
    case "appearance":
      return <AppearancePanel />;
    case "notifications":
      return <NotificationsPanel />;
  }
}
