export function safeFcmPath(value?: string): string {
  try {
    const url = new URL(value || "/", "https://arroyobus.net");
    return url.origin === "https://arroyobus.net" ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}

export function isStaleFcmToken(status: number, responseBody: string): boolean {
  return (status === 404 && /UNREGISTERED/i.test(responseBody))
    || (status === 400 && /INVALID_ARGUMENT|UNREGISTERED/i.test(responseBody));
}
