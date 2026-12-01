import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SettingHistory } from "@/components/settings/setting-history";
import { SettingsForm } from "@/components/settings/settings-form";
import { requireRole } from "@/lib/auth/session";
import { getHrSettings, getSettingsDeps } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requireRole("hr_admin");
  const { values, isSet, changes } = await getHrSettings(session, getSettingsDeps());

  return (
    <>
      <PageHeader
        title="Settings"
        description="Operational settings for everyone. A change applies to new proposals, sign-ins and requests only — nothing already in progress changes. Every change is recorded."
      />
      <SettingsForm values={values} isSet={isSet} />
      <SettingHistory changes={changes} />
    </>
  );
}
