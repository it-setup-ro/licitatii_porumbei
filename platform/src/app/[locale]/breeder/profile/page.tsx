import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHeader from "@/components/PageHeader";
import { redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth";
import { breederOfCurrentUser } from "@/lib/breeder-access";
import BreederNav from "@/components/BreederNav";
import BreederProfileForm from "@/components/BreederProfileForm";

export const dynamic = "force-dynamic";

/**
 * Fișa mea — ce se vede despre crescător pe site: poza, localitatea, povestea
 * și rezultatele. Plus aliasul contului. Numele rămâne al administratorului:
 * de el atârnă titlurile licitațiilor și tot ce s-a vândut până acum.
 */
export default async function BreederProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("breeder");

  const user = await getCurrentUser();
  if (!user) redirect({ href: "/login", locale });
  const acces = await breederOfCurrentUser();
  if (!acces) redirect({ href: "/account", locale });
  const { breeder } = acces!;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader title={t("myProfile")} intro={t("profileIntro")} icon="oameni">
        <BreederNav active="profile" />
      </PageHeader>

      <div className="mt-6 rounded-2xl border border-line-blue bg-white p-6">
        <p className="text-sm">
          <span className="text-ink-soft">{t("nameLabel")}: </span>
          <span className="font-semibold" data-testid="breeder-name">
            {breeder.name}
          </span>
        </p>
        <p className="mt-1 text-xs text-ink-soft">{t("nameFixed")}</p>
      </div>

      <BreederProfileForm
        initial={{
          alias: acces!.user.nickname ?? "",
          city: breeder.city ?? "",
          country: breeder.country ?? "",
          photoUrl: breeder.photoUrl ?? "",
          storyRo: breeder.storyRo ?? "",
          storyEn: breeder.storyEn ?? "",
          resultsRo: breeder.resultsRo ?? "",
          resultsEn: breeder.resultsEn ?? "",
          notifyByEmail: breeder.notifyByEmail,
        }}
      />
    </div>
  );
}
