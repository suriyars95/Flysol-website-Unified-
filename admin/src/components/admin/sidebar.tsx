"use client"

import {
  LayoutDashboard,
  FileText,
  Settings,
  Users,
  ImageIcon,
  Layers,
  Briefcase,
  Phone,
  FileCode,
  Newspaper,
  Monitor,
  MessageSquare,
  Shapes,
  Globe,
  Map,
  Zap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Link, useLocation } from "react-router-dom"

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/" },
  { icon: FileText, label: "Home", href: "/home" },
  { icon: FileText, label: "About", href: "/about" },
  { icon: FileText, label: "Why Flysol", href: "/why-flysol" },
  { icon: Layers, label: "Services", href: "/services" },
  { icon: Briefcase, label: "Products", href: "/products" },
  { icon: Newspaper, label: "Blog", href: "/blog" },
  { icon: Globe, label: "Global SEO", href: "/seo-settings" },
  { icon: Map, label: "Sitemap", href: "/sitemap" },
  { icon: FileCode, label: "Robots.txt", href: "/robots-txt" },
  { icon: Zap, label: "Performance", href: "/performance-seo" },
  { icon: MessageSquare, label: "Leads", href: "/leads" },
  { icon: FileCode, label: "Case Studies", href: "/case-studies" },
  { icon: Users, label: "Careers", href: "/careers" },
  { icon: Phone, label: "Contact", href: "/contact" },
  { icon: Shapes, label: "Icons", href: "/icons" },
  { icon: ImageIcon, label: "Media Library", href: "/media" },
  { icon: Settings, label: "Settings", href: "/settings" },
]

export function Sidebar() {
  const { pathname } = useLocation()

  return (
    <aside className="w-64 border-r border-border bg-background flex flex-col h-screen sticky top-0 font-sans shrink-0 transition-colors duration-300">
      <div className="p-6 flex items-center gap-3">
        <img src="/logo.png" alt="Flysol Logo" className="w-8 h-8 object-contain" />
        <span className="font-bold text-lg tracking-tight text-foreground uppercase">Flysol</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.label} to={item.href} onClick={() => console.log(`Sidebar: Navigating to ${item.label} (${item.href})`)}>
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 group relative transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary hover:bg-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive && "drop-shadow-[0_0_8px_rgba(128,0,255,0.6)]")} />
                <span className="font-medium">{item.label}</span>
                {isActive && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-branding rounded-l" />
                )}
              </Button>
            </Link>
          )
        })}
      </div>

      <div className="p-4 mt-auto border-t border-border">
        <div className="flex items-center gap-3 px-2 py-3 rounded-lg bg-muted/50 border border-border">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
            JD
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-xs font-bold text-foreground truncate">John Doe</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Admin</p>
          </div>
          <Monitor className="w-4 h-4 text-primary animate-pulse" />
        </div>
      </div>
    </aside>
  )
}
