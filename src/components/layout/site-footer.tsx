import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { landingStyles } from "@/components/landing/landing.styles";
import { siblingProductHome } from "@/lib/sibling-product";

type SiteFooterProps = {
  locale: string;
  /** Public landing vs auth/legal pages (legal line only). */
  variant?: "marketing" | "auth";
};

export async function SiteFooter({
  locale,
  variant = "auth",
}: SiteFooterProps) {
  const t = await getTranslations();
  const year = new Date().getFullYear();

  return (
    <footer className={landingStyles.footer}>
      <div className={landingStyles.footerInner}>
        {variant === "marketing" ? (
          <div className={landingStyles.footerTop}>
            <nav
              className={landingStyles.footerGroup}
              aria-label={t("landing.productsNav")}
            >
              <a
                href={siblingProductHome(locale)}
                className={landingStyles.footerLink}
                rel="noopener noreferrer"
              >
                {t("landing.siblingLink")}
              </a>
            </nav>
            <nav
              className={landingStyles.footerGroup}
              aria-label={t("landing.footerNav")}
            >
              <Link href={`/${locale}#faq`} className={landingStyles.footerLink}>
                {t("landing.faqTitle")}
              </Link>
              <Link
                href={`/${locale}/contact`}
                className={landingStyles.footerLink}
              >
                {t("contact.title")}
              </Link>
            </nav>
          </div>
        ) : null}
        <p className={landingStyles.footerCopy}>
          <span>{t("landing.footerCopy", { year })}</span>
          <span aria-hidden="true">·</span>
          <Link href={`/${locale}/privacy`} className={landingStyles.footerLink}>
            {t("legal.privacy")}
          </Link>
          <span aria-hidden="true">·</span>
          <Link href={`/${locale}/terms`} className={landingStyles.footerLink}>
            {t("legal.terms")}
          </Link>
        </p>
      </div>
    </footer>
  );
}
