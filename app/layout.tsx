import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "DATAVERSE Ops", description: "Private event operations and participant management.", applicationName: "DATAVERSE Ops", appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "DATAVERSE Ops" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, themeColor: "#090b12" };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }