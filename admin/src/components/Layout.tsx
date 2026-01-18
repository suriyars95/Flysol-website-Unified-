import type React from "react"
import { Sidebar } from "@/components/admin/sidebar"
import { TopBar } from "@/components/admin/top-bar"
import { Toaster } from "@/components/ui/sonner"

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen bg-background text-foreground selection:bg-purple-branding/30">
            <Sidebar />
            <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
                <TopBar />
                {children}
            </main>
            <Toaster />
        </div>
    )
}
