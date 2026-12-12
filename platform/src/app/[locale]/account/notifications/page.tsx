import { getSettings } from "@/lib/settings";
import Gol from "@/components/Gol";
import PageHeader from "@/components/PageHeader";
import { getTranslations, getLocale, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notifValues } from "@/lib/notif-text";
import AccountNav from "@/components/AccountNav";
import MarkAllReadButton from "@/components/MarkAllReadButton";
import { platformFormat } from "@/lib/platform-time";
import { intlLocale } from "@/lib/locales";

export const dynamic = "force-dynamic";

export default async function NotificationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("account");
  const tn = await getTranslations("notif");
  const currentLocale = await getLocale();
  const user = await getCurrentUser();
  if (!user) redirect({ href: "/login", locale });

  const notifications = await prisma.notification.findMany({
    where: { userId: user!.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const { platformCurrency } = await getSettings();

  const render = (type: string, paramsJson: string) => {
    let p: Record<string, string | number> = {};
    try {
      p = JSON.parse(paramsJson);
    } catch {
      // parametri corupti — afisam fara
    }
    const values = notifValues(p, platformCurrency, currentLocale);
    try {
      return tn(type as "OUTBID", values as Record<string, string>);
    } catch {
      return type;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader title={t("notifications")} icon="info">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <AccountNav active="notifications" />
          <MarkAllReadButton />
        </div>
      </PageHeader>
      {notifications.length === 0 ? (
        <Gol text={t("noNotifications")} />
      ) : (
        <div className="mt-6 space-y-2" data-testid="notifications-list">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-xl border p-4 text-sm ${
                n.readAt ? "border-line-blue bg-white" : "border-wing-blue/30 bg-wing-blue/5"
              }`}
              data-testid={`notif-${n.type.toLowerCase()}`}
            >
              <p className="font-medium">{render(n.type, n.paramsJson)}</p>
              <p className="mt-1 text-xs text-ink-soft">
                {platformFormat(intlLocale(currentLocale), {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(n.createdAt)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
