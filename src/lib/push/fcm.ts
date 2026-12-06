export function safeFcmPath(value?: string): string {
  try {
    const url = new URL(value || "/", "https://arroyobus.net");
    return url.origin === "https://arroyobus.net" ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}

export interface FcmNotificationInput {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

export function buildFcmMessage(token: string, note: FcmNotificationInput) {
  return {
    message: {
      token,
      // Android displays this payload in the background; web keeps its safe data and service worker.
      notification: { title: note.title, body: note.body },
      data: {
        title: note.title,
        body: note.body,
        path: safeFcmPath(note.url),
        tag: note.tag || "",
      },
      android: {
        priority: "HIGH",
        notification: {
          channelId: "arroyobus-service",
          color: "#D8FF38",
          icon: "ic_stat_arroyobus",
          tag: note.tag || "",
          defaultSound: true,
        },
      },
      webpush: { headers: { TTL: "600", Urgency: "high" } },
    },
  };
}

export function isStaleFcmToken(status: number, responseBody: string): boolean {
  return (status === 404 && /UNREGISTERED/i.test(responseBody))
    || (status === 400 && /INVALID_ARGUMENT|UNREGISTERED/i.test(responseBody));
}
