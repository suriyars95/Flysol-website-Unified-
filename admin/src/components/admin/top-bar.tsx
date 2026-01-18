import { Search, Plus, Bell, Command, ShieldCheck, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SyncButton } from "./sync-button"
import { useTheme } from "@/components/theme-provider"

export function TopBar() {
  const { setTheme, theme } = useTheme()
  return (
    <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-8">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-cyber-blue transition-colors" />
          <input
            type="text"
            placeholder="Search CMS..."
            className="w-full bg-white/5 border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue/30 transition-all"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] text-muted-foreground font-mono bg-white/5 px-1.5 py-0.5 rounded">
            <Command className="w-2.5 h-2.5" /> K
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-cyber-blue/30 bg-cyber-blue/10 text-cyber-blue gap-1.5 py-1 px-3">
            <span className="w-1.5 h-1.5 rounded-full bg-cyber-blue animate-pulse" />
            Production
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="rounded-full w-8 h-8 bg-background border border-border hover:bg-muted"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
            <span className="sr-only">Toggle theme</span>
          </Button>
          <Badge
            variant="outline"
            className="border-purple-branding/30 bg-purple-branding/10 text-purple-branding gap-1.5 py-1 px-3"
          >
            <ShieldCheck className="w-3 h-3" />
            Full Access
          </Badge>
        </div>

        <div className="h-4 w-px bg-border" />

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            className="relative text-muted-foreground hover:text-white hover:border-white/20 bg-transparent"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-phlox-action rounded-full border-2 border-onyx" />
          </Button>
          <SyncButton />
          <Button className="bg-phlox-action hover:bg-phlox-action/90 text-white gap-2 shadow-[0_4px_20px_rgba(220,0,254,0.3)] border-none font-bold">
            <Plus className="w-4 h-4" />
            Add Content
          </Button>
        </div>
      </div>
    </header>
  )
}
