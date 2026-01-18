"use client"

import { useState } from "react"
import { RefreshCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { forceSyncData } from "@/lib/api"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export function SyncButton() {
    const [isSyncing, setIsSyncing] = useState(false)

    const handleSync = async () => {
        setIsSyncing(true)
        try {
            const result = await forceSyncData()
            if (result.success) {
                toast.success(result.message)
            } else {
                toast.error(result.message)
            }
        } catch (error) {
            toast.error("An unexpected error occurred during sync")
            console.error(error)
        } finally {
            setIsSyncing(false)
        }
    }

    return (
        <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={isSyncing}
            className={cn(
                "bg-white/5 border-white/10 text-white gap-2 transition-all hover:bg-white/10",
                isSyncing && "opacity-70 cursor-not-allowed"
            )}
        >
            {isSyncing ? (
                <Loader2 className="w-4 h-4 animate-spin text-cyber-blue" />
            ) : (
                <RefreshCw className="w-4 h-4 text-cyber-blue" />
            )}
            <span className="hidden sm:inline">
                {isSyncing ? "Syncing..." : "Force Sync"}
            </span>
        </Button>
    )
}
