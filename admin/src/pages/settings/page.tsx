
import { Card } from "@/components/ui/card"

export default function SettingsPage() {
    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <section>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Admin Settings</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Configure your dashboard and application preferences.
                    </p>
                </section>

                <Card className="p-12 bg-steel/30 border-border text-center">
                    <h2 className="text-xl font-bold text-white mb-2">Settings Panel Coming Soon</h2>
                    <p className="text-muted-foreground">This interface is currently under development.</p>
                </Card>
            </div>
        </>
    )
}
