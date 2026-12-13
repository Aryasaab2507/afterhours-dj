import type {Metadata} from "next";
import "./globals.css";
import PlatformShell from "@/components/PlatformShell";
export const metadata:Metadata={title:"AFTERHOURS — Your party. Your sound.",description:"Tell us the room. We'll build the set. Discover Hindi, Punjabi and global party sounds."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><PlatformShell>{children}</PlatformShell></body></html>}
