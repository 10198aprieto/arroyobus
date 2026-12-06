import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.android.arroyobusproyectoindependiente",
  appName: "ArroyoBus",
  webDir: "public",
  server: {
    url: "https://arroyobus.net",
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: "#111111",
  },
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_arroyobus",
      iconColor: "#D8FF38",
    },
  },
};

export default config;
