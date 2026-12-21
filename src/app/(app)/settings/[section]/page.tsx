import { notFound } from "next/navigation";
import { SettingsSectionView } from "@/components/settings/section-view";
import {
  SETTINGS_SECTION_IDS,
  isSettingsSectionId,
} from "@/lib/settings/sections";

export function generateStaticParams() {
  return SETTINGS_SECTION_IDS.map((section) => ({ section }));
}

export default async function SettingsSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!isSettingsSectionId(section)) notFound();
  return <SettingsSectionView section={section} />;
}
