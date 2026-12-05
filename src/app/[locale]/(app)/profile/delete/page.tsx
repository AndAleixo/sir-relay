import { redirect } from "next/navigation";

/** Legacy URL — account delete lives inline on /profile danger zone. */
export default async function DeleteAccountPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const { error } = await searchParams;
  const q = error ? `?deleteError=${encodeURIComponent(error)}` : "";
  redirect(`/${locale}/profile${q}`);
}
