import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import VenuePortal from "./venue-portal";

const inter = localFont({
  src: [
    { path: "./fonts/Inter-Regular.ttf", weight: "400", style: "normal" },
    { path: "./fonts/Inter-Medium.ttf", weight: "500", style: "normal" },
    { path: "./fonts/Inter-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./fonts/Inter-Bold.ttf", weight: "700", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ранак — бронирование столика",
  description: "Ранак, пл. Свободы 4, Минск. Выберите количество гостей для вашего визита.",
  alternates: { canonical: "https://nixroll.co/portal/" },
  openGraph: {
    title: "Ранак — бронирование столика",
    description: "пл. Свободы 4, Минск",
    url: "https://nixroll.co/portal/",
    images: [{ url: "/portal/poster.jpg", width: 720, height: 960 }],
    locale: "ru_BY",
    type: "website",
  },
  twitter: { card: "summary", title: "Ранак — бронирование столика", images: ["/portal/logo.jpg"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function PortalPage() {
  return <VenuePortal fontClassName={inter.className} />;
}
