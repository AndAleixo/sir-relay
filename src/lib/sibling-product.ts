/** Public origin of the sibling Sir product (SLearn). */
export function siblingProductOrigin(): string {
  return (
    process.env.SIBLING_PRODUCT_URL?.replace(/\/$/, "") ||
    "https://app.sirlearn.com"
  );
}

export function siblingProductHome(locale: string): string {
  return `${siblingProductOrigin()}/${locale}`;
}
