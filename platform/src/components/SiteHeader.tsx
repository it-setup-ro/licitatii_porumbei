"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import LogoMark from "./LogoMark";
import AccountMenu from "./AccountMenu";
import { pick } from "@/lib/locales";

/**
 * Antetul si navigatia.
 *
 * Intrarile cu mai mult continut — Articole, Concursuri, Informatii — stau
 * stranse si se desfac la clic, si pe calculator (dropdown), si pe telefon
 * (acordeon in panoul hamburger). Inainte, pe telefon toate cele sase linkuri
 * de concursuri si cele trei pagini de informatii erau desfasurate din start,
 * iar meniul avea peste douazeci de randuri.
 */

type HeaderUser = {
  id: string;
  name: string;
  role: string;
  sellerStatus: string | null;
} | null;

/** O intrare din submeniu, cu eticheta deja tradusa. */
type SubItem = { href: string; label: string; testid: string };

type NavItem = {
  href: string;
  label: string;
  testid: string;
  /** semnul desenat în fața etichetei (vezi `SEMNE_MENIU`) */
  icon?: keyof typeof SEMNE_MENIU;
  /** prezenta lor face intrarea sa se comporte ca dropdown */
  children?: SubItem[];
  submenuTestid?: string;
  /** latime dropdown pe calculator */
  wide?: boolean;
};

/**
 * Semnele din meniu, cerute de client („Pictograme recomandate: Acasă —
 * house, Articole — newspaper…"). Desenate aici, cu linii simple, ca să nu
 * aducem o bibliotecă întreagă de pictograme pentru șapte semne.
 */
const SEMNE_MENIU = {
  acasa: ["M3 10.5 12 3l9 7.5", "M5 9.5V21h14V9.5", "M10 21v-6h4v6"],
  articole: [
    "M3 5h12v15H4a1 1 0 0 1-1-1z",
    "M15 9h5v9a2 2 0 0 1-2 2h-3",
    "M6 9h6M6 13h6M6 17h4",
  ],
  cupa: [
    "M7 4h10v4a5 5 0 0 1-10 0z",
    "M7 5H4v1.5A3.5 3.5 0 0 0 7.5 10",
    "M17 5h3v1.5A3.5 3.5 0 0 1 16.5 10",
    "M12 13v4M8.5 20h7",
  ],
  oameni: [
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7",
    "M2.5 20c0-3.3 2.9-5.5 6.5-5.5s6.5 2.2 6.5 5.5",
    "M17 5.2a3.2 3.2 0 0 1 0 6.1",
    "M18.5 14.4c2 .7 3 2.3 3 5.6",
  ],
  ciocanel: ["M12.5 3.5 8 8l4.5 4.5L17 8z", "m10.2 10.2-6 6", "M3 21h9"],
  eticheta: ["M3 3h8l10 10-8 8L3 11z", "M7.5 7.5h.01"],
  sacosa: ["M6 7h12l1 13H5z", "M9 10V6a3 3 0 0 1 6 0v4"],
} as const;

function SemnMeniu({ name }: { name: keyof typeof SEMNE_MENIU }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {SEMNE_MENIU[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Linkuri catre site-uri externe (submeniul Concursuri), venite din DB. */
export type ExternalNavLink = {
  id: string;
  /** subcategoria din meniu (ex. OLR); null = linkul stă singur */
  category?: string | null;
  labelRo: string;
  labelEn: string;
  url: string | null;
};

export default function SiteHeader({
  siteName,
  user,
  unreadCount,
  cartCount,
  contestLinks,
  sellEnabled = true,
  isBreeder = false,
}: {
  siteName: string;
  user: HeaderUser;
  unreadCount: number;
  cartCount: number;
  contestLinks: ExternalNavLink[];
  /** „+ Vinde un porumbel" — doar cât fluxul crescătorilor e pornit din Setări */
  sellEnabled?: boolean;
  /** contul are fișă de crescător: în caseta de cont apare „Crescător" */
  isBreeder?: boolean;
}) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  // subcategoria de linkuri deschisa (ex. OLR)
  const [openLinkGroup, setOpenLinkGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  // închide submeniul deschis la clic în afara navigației
  useEffect(() => {
    if (!openMenu) return;
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [openMenu]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Linkurile externe, strânse pe subcategorii, în ordinea din administrare.
  const linkGroups: { category: string | null; links: ExternalNavLink[] }[] = [];
  const grupIndex = new Map<string, number>();
  for (const link of contestLinks) {
    const cat = link.category?.trim() || null;
    if (!cat) {
      linkGroups.push({ category: null, links: [link] });
      continue;
    }
    const idx = grupIndex.get(cat);
    if (idx === undefined) {
      grupIndex.set(cat, linkGroups.length);
      linkGroups.push({ category: cat, links: [link] });
    } else {
      linkGroups[idx].links.push(link);
    }
  }

  const canSell =
    // adminul listează oricând; crescătorii doar dacă e pornit din Setări
    user && (user.role === "ADMIN" || (sellEnabled && user.sellerStatus === "APPROVED"));

  /*
    Meniul de sus, cerut de client: scurt, fără submeniuri în afară de Curse &
    Rezultate (acolo sunt linkuri externe). Articolele deschid direct pagina cu
    toate articolele; „Comunitate" a devenit „Crescători", iar interviurile cu
    ei vor sta tot în pagina crescătorilor. Informații, Transport și agenți,
    Despre noi și Contact au rămas doar în subsol — sunt suficiente acolo.
  */
  const items: NavItem[] = [
    { href: "/", label: t("home"), testid: "nav-home", icon: "acasa" },
    { href: "/articles", label: t("articles"), testid: "nav-articles", icon: "articole" },
    {
      href: "/contests",
      label: t("contests"),
      testid: "nav-contests",
      icon: "cupa",
      // continutul e randat separat (sunt linkuri externe, nu interne)
      children: [],
      submenuTestid: "contests-submenu",
      wide: true,
    },
    { href: "/sellers", label: t("breeders"), testid: "nav-community", icon: "oameni" },
    { href: "/auctions", label: t("auctions"), testid: "nav-auctions", icon: "ciocanel" },
    { href: "/fixed-price", label: t("fixedPrice"), testid: "nav-fixed", icon: "eticheta" },
    { href: "/products", label: t("products"), testid: "nav-products", icon: "sacosa" },
  ];

  /**
   * Pagina pe care stă omul se vede în meniu: crem pentru restul, auriu
   * pentru Licitații — exact cum cere clientul („Pentru categoria Licitații:
   * se poate folosi un fundal auriu"). Fără asta, meniul alb nu spune unde ești.
   */
  const aici = (item: NavItem) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

  const clasaMeniu = (item: NavItem) => {
    const baza =
      "flex items-center gap-2 whitespace-nowrap rounded-[10px] px-2.5 py-2 transition-colors";
    if (!aici(item)) return `${baza} text-ink hover:bg-sky-soft hover:text-wing-blue`;
    return item.testid === "nav-auctions"
      ? `${baza} bg-wing-orange font-semibold text-white`
      : `${baza} bg-gold-soft font-semibold text-ink`;
  };

  const isContests = (item: NavItem) => item.testid === "nav-contests";

  return (
    <header className="sticky top-0 z-40 border-b border-line-blue bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2" data-testid="logo-home">
          <LogoMark size={38} alt={siteName} />
          <span className="font-display text-base font-bold leading-tight tracking-tight sm:text-lg">
            {siteName}
          </span>
        </Link>

        {/* Cautare — duce in pagina de licitatii, care stie deja `?q=`.
            Pe telefon sta in panoul de meniu, ca sa nu inghesuim antetul. */}
        <SearchBox
          className="ms-auto hidden w-64 lg:block"
          placeholder={t("searchPlaceholder")}
          testid="header-search"
          onSearch={(q) => router.push(`/auctions?q=${encodeURIComponent(q)}`)}
        />

        <div className="ms-auto flex items-center gap-1.5 lg:ms-3 sm:gap-2">
          {/* Coș */}
          <Link
            href="/cart"
            data-testid="cart-link"
            aria-label={t("cart")}
            title={t("cart")}
            className="relative rounded-full p-2 text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="18" cy="20" r="1.5" />
              <path d="M2 3h2.5l2.4 12.4a2 2 0 0 0 2 1.6h8.3a2 2 0 0 0 2-1.6L21 7H5.6" />
            </svg>
            {cartCount > 0 && (
              <span
                className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-wing-orange px-1 text-xs font-bold text-white"
                data-testid="cart-badge"
              >
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>

          {/* Caseta de cont (telefon) — autentificare SI iesire in acelasi loc */}
          <div className="lg:hidden">
            <AccountMenu user={user} unreadCount={unreadCount} variant="icon" sellEnabled={sellEnabled} isBreeder={isBreeder} />
          </div>

          {/* Clopoțel notificări */}
          {user && (
            <Link
              href="/account/notifications"
              data-testid="notif-bell"
              aria-label={
                unreadCount > 0 ? `${t("notifications")} (${unreadCount})` : t("notifications")
              }
              title={t("notifications")}
              className="relative rounded-full p-2 text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span
                  className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-wing-red px-1 text-xs font-bold text-white"
                  data-testid="unread-badge"
                >
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          )}

          {/* Caseta de cont (desktop) */}
          <div className="hidden lg:block">
            <AccountMenu user={user} unreadCount={unreadCount} variant="full" sellEnabled={sellEnabled} isBreeder={isBreeder} />
          </div>

          <button
            onClick={() => {
              // panoul se redeschide mereu cu grupurile stranse
              setOpenGroup(null);
              setMobileOpen((v) => !v);
            }}
            data-testid="mobile-menu-button"
            aria-label={t("menu")}
            aria-expanded={mobileOpen}
            className="rounded-lg p-2 text-ink transition-colors hover:bg-ink/5 lg:hidden"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M3 12h18" />
                  <path d="M3 6h18" />
                  <path d="M3 18h18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Navigația principală — desktop */}
      <nav className="hidden border-t border-line-blue bg-white lg:block" data-testid="main-nav">
        <ul
          ref={navRef}
          className="mx-auto flex max-w-6xl items-center gap-1 px-4 py-1 text-sm font-medium"
        >
          {items.map((item) =>
            item.children ? (
              <li className="relative" key={item.testid}>
                <button
                  onClick={() => setOpenMenu((v) => (v === item.testid ? null : item.testid))}
                  data-testid={item.testid}
                  aria-expanded={openMenu === item.testid}
                  className={clasaMeniu(item)}
                >
                  {item.icon && <SemnMeniu name={item.icon} />}
                  {item.label}
                  <Chevron open={openMenu === item.testid} />
                </button>
                {openMenu === item.testid && (
                  <ul
                    className={`absolute start-0 z-50 rounded-xl border border-ink/10 bg-white p-2 shadow-xl ${
                      item.wide ? "w-72" : "w-64"
                    }`}
                    data-testid={item.submenuTestid}
                    onClick={() => setOpenMenu(null)}
                  >
                    {isContests(item)
                      ? [
                          // concursurile organizate de platforma, inaintea site-urilor
                          // externe: pana acum nu se ajungea la ele din meniu deloc
                          <li key="ours">
                            <Link
                              href="/contests"
                              data-testid="nav-our-contests"
                              className="block truncate rounded-lg px-3 py-2 font-semibold text-wing-blue hover:bg-ink/5"
                            >
                              {t("ourContests")}
                            </Link>
                          </li>,
                          ...linkGroups.map((g) =>
                            g.category ? (
                              <li key={`grup-${g.category}`}>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenLinkGroup((v) => (v === g.category ? null : g.category));
                                  }}
                                  aria-expanded={openLinkGroup === g.category}
                                  data-testid="contest-group"
                                  className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start font-semibold hover:bg-ink/5"
                                >
                                  {g.category}
                                  <Chevron open={openLinkGroup === g.category} />
                                </button>
                                {openLinkGroup === g.category && (
                                  <ul className="ms-3 border-s border-ink/10 ps-2" data-testid="contest-group-items">
                                    {g.links.map((link) => (
                                      <li key={link.id}>
                                        <ExternalItem link={link} locale={locale} soonLabel={t("comingSoon")} />
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </li>
                            ) : (
                              g.links.map((link) => (
                                <li key={link.id}>
                                  <ExternalItem link={link} locale={locale} soonLabel={t("comingSoon")} />
                                </li>
                              ))
                            )
                          ),
                        ]
                      : item.children.map((child, i) => (
                          <li key={`${child.testid}-${i}`}>
                            <Link
                              href={child.href}
                              data-testid={child.testid}
                              className="block truncate rounded-lg px-3 py-2 hover:bg-ink/5"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                  </ul>
                )}
              </li>
            ) : (
              <li key={item.testid}>
                <Link
                  href={item.href}
                  data-testid={item.testid}
                  className={clasaMeniu(item)}
                >
                  {item.icon && <SemnMeniu name={item.icon} />}
                  {item.label}
                </Link>
              </li>
            )
          )}
          {canSell && (
            <li className="ms-auto">
              <Link
                href="/sell"
                data-testid="nav-sell"
                className="block px-3 py-2.5 font-semibold text-wing-orange transition-colors hover:text-wing-red"
              >
                + {t("sell")}
              </Link>
            </li>
          )}
          {user?.role === "ADMIN" && (
            <li className={canSell ? "" : "ms-auto"}>
              <Link
                href="/admin"
                data-testid="nav-admin"
                className="block px-3 py-2.5 text-wing-blue transition-colors hover:text-wing-orange"
              >
                {t("admin")}
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* Panoul mobil */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 top-[57px] z-30 bg-ink/20 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            className="absolute inset-x-0 z-40 max-h-[calc(100vh-57px)] overflow-y-auto border-b border-ink/10 bg-ivory p-4 shadow-xl lg:hidden"
            data-testid="mobile-menu"
            onClick={() => setMobileOpen(false)}
          >
            <div className="space-y-1">
              <div className="mb-3" onClick={(e) => e.stopPropagation()}>
                <SearchBox
                  placeholder={t("searchPlaceholder")}
                  testid="m-search"
                  onSearch={(q) => {
                    setMobileOpen(false);
                    router.push(`/auctions?q=${encodeURIComponent(q)}`);
                  }}
                />
              </div>
              {items.map((item) =>
                item.children ? (
                  <div key={item.testid} data-testid={`m-${item.testid.replace("nav-", "")}-group`}>
                    <button
                      onClick={(e) => {
                        // altfel clicul urca la <nav> si inchide tot panoul
                        e.stopPropagation();
                        setOpenGroup((v) => (v === item.testid ? null : item.testid));
                      }}
                      data-testid={`m-${item.testid.replace("nav-", "")}-toggle`}
                      aria-expanded={openGroup === item.testid}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-start font-medium hover:bg-ink/5"
                    >
                      {item.label}
                      <Chevron open={openGroup === item.testid} />
                    </button>
                    {openGroup === item.testid && (
                      <div className="ms-4 border-s border-ink/10 ps-2">
                        {isContests(item)
                          ? [
                              <MobileLink
                                key="ours"
                                href="/contests"
                                label={t("ourContests")}
                                testid="m-our-contests"
                                accent
                              />,
                              ...linkGroups.map((g) =>
                                g.category ? (
                                  <div key={`m-grup-${g.category}`}>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenLinkGroup((v) => (v === g.category ? null : g.category));
                                      }}
                                      aria-expanded={openLinkGroup === g.category}
                                      data-testid="m-contest-group"
                                      className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-start text-sm font-semibold hover:bg-ink/5"
                                    >
                                      {g.category}
                                      <Chevron open={openLinkGroup === g.category} />
                                    </button>
                                    {openLinkGroup === g.category && (
                                      <div className="ms-3 border-s border-ink/10 ps-2">
                                        {g.links.map((link) => (
                                          <ExternalItem
                                            key={link.id}
                                            link={link}
                                            locale={locale}
                                            soonLabel={t("comingSoon")}
                                            mobile
                                          />
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  g.links.map((link) => (
                                    <ExternalItem
                                      key={link.id}
                                      link={link}
                                      locale={locale}
                                      soonLabel={t("comingSoon")}
                                      mobile
                                    />
                                  ))
                                )
                              ),
                            ]
                          : item.children.map((child, i) => (
                              <MobileLink
                                key={`${child.testid}-${i}`}
                                href={child.href}
                                label={child.label}
                                testid={`m-${child.testid.replace("nav-", "")}`}
                                small
                              />
                            ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <MobileLink
                    key={item.testid}
                    href={item.href}
                    label={item.label}
                    testid={`m-${item.testid.replace("nav-", "")}`}
                  />
                )
              )}
              {canSell && (
                <MobileLink href="/sell" label={`+ ${t("sell")}`} testid="m-sell" accent />
              )}
              {user?.role === "ADMIN" && (
                <MobileLink href="/admin" label={t("admin")} testid="m-admin" accent />
              )}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}

/** Casetă de căutare: un formular, nu un buton care deschide alt ecran. */
function SearchBox({
  placeholder,
  testid,
  onSearch,
  className = "",
}: {
  placeholder: string;
  testid: string;
  onSearch: (q: string) => void;
  className?: string;
}) {
  return (
    <form
      role="search"
      className={`relative ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get("q");
        if (typeof q === "string" && q.trim()) onSearch(q.trim());
      }}
    >
      <input
        name="q"
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        data-testid={testid}
        className="w-full rounded-full border border-line-blue bg-white py-2 ps-4 pe-10 text-sm outline-none transition-colors focus:border-wing-blue"
      />
      <button
        type="submit"
        aria-label={placeholder}
        data-testid={`${testid}-submit`}
        className="absolute end-1 top-1/2 -translate-y-1/2 rounded-full p-2 text-wing-blue/70 hover:text-wing-blue"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </form>
  );
}

function MobileLink({
  href,
  label,
  testid,
  accent = false,
  small = false,
}: {
  href: string;
  label: string;
  testid: string;
  accent?: boolean;
  small?: boolean;
}) {
  return (
    <Link
      href={href}
      data-testid={testid}
      className={`block rounded-lg px-3 hover:bg-ink/5 ${
        small ? "py-2.5 text-sm text-ink/70" : "py-2.5 font-medium"
      } ${accent ? "text-wing-blue" : ""}`}
    >
      {label}
    </Link>
  );
}

function Chevron({ open = false }: { open?: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      aria-hidden="true"
      className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Intrare catre un site extern.
 * `rel="noopener noreferrer"` e obligatoriu la target="_blank": fara `noopener`,
 * pagina externa poate manipula fereastra noastra prin `window.opener`.
 * Fara URL, intrarea e afisata inactiv, cu eticheta „in curand".
 */
function ExternalItem({
  link,
  locale,
  soonLabel,
  mobile = false,
}: {
  link: ExternalNavLink;
  locale: string;
  soonLabel: string;
  mobile?: boolean;
}) {
  const label = pick(locale, link.labelRo, link.labelEn);
  const base = mobile
    ? "flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm"
    : "flex items-center justify-between gap-2 rounded-lg px-3 py-2";

  if (!link.url) {
    return (
      <span
        className={`${base} cursor-default text-ink/40`}
        data-testid="contest-link-soon"
        title={soonLabel}
      >
        {label}
        <span className="ms-2 rounded bg-ink/5 px-1.5 py-0.5 text-xs">{soonLabel}</span>
      </span>
    );
  }

  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="contest-link"
      className={`${base} hover:bg-ink/5 hover:text-wing-orange`}
    >
      {label}
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 opacity-50"
      >
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <path d="M15 3h6v6" />
        <path d="M10 14 21 3" />
      </svg>
    </a>
  );
}
