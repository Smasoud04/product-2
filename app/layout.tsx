import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"Bailey Auto Repair | Shop Manager",description:"Customers, vehicles, repair orders, and follow-ups for Bailey Auto Repair.",icons:{icon:"/favicon.svg",shortcut:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className="antialiased">{children}</body></html>;}
