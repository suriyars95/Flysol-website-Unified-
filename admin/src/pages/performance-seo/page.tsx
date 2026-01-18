"use client"


import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import { Save, Zap, TrendingUp, Image as ImageIcon, Database, Code, Rocket } from "lucide-react"

const API_BASE_URL = "/backend-api"

interface PerformanceSettings {
    lazy_load_images: boolean
    enable_browser_caching: boolean
    preload_hero_images: boolean
    defer_non_critical_js: boolean
    performance_score: number
    status: string
}

export default function PerformanceSEOPage() {
    const [settings, setSettings] = useState<PerformanceSettings>({
        lazy_load_images: true,
        enable_browser_caching: true,
        preload_hero_images: true,
        defer_non_critical_js: true,
        performance_score: 100,
        status: "Good"
    })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-performance-settings.php`)
            const data = await response.json()
            if (data.success) {
                setSettings(data)
            }
        } catch (error) {
            console.error("Error fetching performance settings:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-performance-settings.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings)
            })
            const data = await response.json()
            if (data.success) {
                setMessage("Performance settings saved successfully!")
                setSettings(prev => ({
                    ...prev,
                    performance_score: data.performance_score,
                    status: data.status
                }))
            } else {
                setMessage(data.message || "Failed to save settings")
            }
        } catch (error) {
            console.error("Error saving settings:", error)
            setMessage("Error saving settings")
        } finally {
            setSaving(false)
            setTimeout(() => setMessage(""), 3000)
        }
    }

    const handleToggle = (field: keyof PerformanceSettings, value: boolean) => {
        setSettings(prev => ({ ...prev, [field]: value }))
    }

    const getStatusColor = (status: string) => {
        if (status === "Good") return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
        if (status === "Needs Improvement") return "text-amber-500 bg-amber-500/10 border-amber-500/20"
        return "text-red-500 bg-red-500/10 border-red-500/20"
    }

    const getStatusIcon = (status: string) => {
        if (status === "Good") return "●"
        if (status === "Needs Improvement") return "▲"
        return "✕"
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Performance SEO</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Optimize your website's loading speed and performance.
                    </p>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-12 h-12 border-4 border-purple-branding border-t-transparent animate-spin rounded-full" />
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {/* Performance Status */}
                        <div className={`rounded-xl border p-6 ${getStatusColor(settings.status)}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <TrendingUp className="w-6 h-6" />
                                    <div>
                                        <h2 className="text-xl font-semibold">Performance Status</h2>
                                        <p className="text-sm opacity-80 mt-1">
                                            {getStatusIcon(settings.status)} {settings.status}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-4xl font-bold">{settings.performance_score}</div>
                                    <div className="text-sm opacity-80">/ 100</div>
                                </div>
                            </div>
                        </div>

                        {/* Optimization Settings */}
                        <div className="rounded-xl border border-border bg-steel/20 p-6 space-y-6">
                            <div className="flex items-center gap-2">
                                <Zap className="w-5 h-5 text-purple-branding" />
                                <h2 className="text-xl font-semibold text-white">Optimization Settings</h2>
                            </div>

                            <div className="space-y-4">
                                {/* Lazy Load Images */}
                                <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-black/20">
                                    <div className="flex items-start gap-3 flex-1">
                                        <ImageIcon className="w-5 h-5 text-blue-400 mt-1" />
                                        <div className="space-y-1">
                                            <Label className="text-white text-base">Lazy Load Images</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Defer loading of off-screen images until they're needed. Reduces initial page load time.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.lazy_load_images}
                                        onCheckedChange={(checked) => handleToggle("lazy_load_images", checked)}
                                    />
                                </div>

                                {/* Enable Browser Caching */}
                                <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-black/20">
                                    <div className="flex items-start gap-3 flex-1">
                                        <Database className="w-5 h-5 text-green-400 mt-1" />
                                        <div className="space-y-1">
                                            <Label className="text-white text-base">Enable Browser Caching</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Store static assets locally in user's browser. Speeds up repeat visits significantly.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.enable_browser_caching}
                                        onCheckedChange={(checked) => handleToggle("enable_browser_caching", checked)}
                                    />
                                </div>

                                {/* Preload Hero Images */}
                                <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-black/20">
                                    <div className="flex items-start gap-3 flex-1">
                                        <Rocket className="w-5 h-5 text-purple-400 mt-1" />
                                        <div className="space-y-1">
                                            <Label className="text-white text-base">Preload Hero Images</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Load critical above-the-fold images immediately. Improves Largest Contentful Paint (LCP).
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.preload_hero_images}
                                        onCheckedChange={(checked) => handleToggle("preload_hero_images", checked)}
                                    />
                                </div>

                                {/* Defer Non-Critical JS */}
                                <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-black/20">
                                    <div className="flex items-start gap-3 flex-1">
                                        <Code className="w-5 h-5 text-amber-400 mt-1" />
                                        <div className="space-y-1">
                                            <Label className="text-white text-base">Defer Non-Critical JavaScript</Label>
                                            <p className="text-sm text-muted-foreground">
                                                Load non-essential scripts after page content. Faster initial render and better FCP.
                                            </p>
                                        </div>
                                    </div>
                                    <Switch
                                        checked={settings.defer_non_critical_js}
                                        onCheckedChange={(checked) => handleToggle("defer_non_critical_js", checked)}
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <Button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="w-full bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? "Saving..." : "Save Settings"}
                                </Button>
                            </div>
                        </div>

                        {/* Info Box */}
                        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-6">
                            <h3 className="text-blue-400 font-semibold mb-2">💡 Performance Tips</h3>
                            <ul className="text-sm text-blue-300 space-y-1">
                                <li>• Each optimization adds 25 points to your performance score</li>
                                <li>• Enable all optimizations for the best user experience</li>
                                <li>• Changes may require frontend rebuild to take effect</li>
                                <li>• Test your website after enabling optimizations</li>
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}
