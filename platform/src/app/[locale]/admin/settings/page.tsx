import FxRateCard from "@/components/admin/FxRateCard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSettings } from "@/lib/settings";
import SettingsForm from "@/components/admin/SettingsForm";

import AdminHeader from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const settings = await getSettings();

  return (
    <div>
      <AdminHeader title={t("settings")} />
      <FxRateCard
        mode={settings.fxMode}
        manualRate={settings.fxManualRate}
        bnrRate={settings.fxBnrRate}
        bnrDate={settings.fxBnrDate}
      />
      <SettingsForm initial={settings} />
    </div>
  );
}
