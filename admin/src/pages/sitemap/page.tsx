"use client"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useState, useEffect } from "react"
import { Save, RefreshCw, ExternalLink, FileText, CheckCircle, XCircle } from "lucide-react"

const API_BASE_URL = "/backend-api"

interface SitemapStatus {
    base_url: string
    last_generated: string | null
    auto_regenerate: boolean
    url_count: number
    sitemap_exists: boolean
    sitemap_url: string
}

export default function SitemapPage() {
    const [status, setStatus] = useState<SitemapStatus | null>(null)
    const [loading, setLoading] = useState(true)
    const [generating, setGenerating] = useState(false)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    const [baseUrl, setBaseUrl] = useState("")
    const [autoRegenerate, setAutoRegenerate] = useState(true)

    useEffect(() => {
        fetchStatus()
    }, [])

    const fetchStatus = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-sitemap-status.php`)
            const data = await response.json()
            if (data.success) {
                setStatus(data)
                setBaseUrl(data.base_url)
                setAutoRegenerate(data.auto_regenerate)
            }
        } catch (error) {
            console.error("Error fetching sitemap status:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveSettings = async () => {
        setSaving(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-sitemap-settings.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    base_url: baseUrl,
                    auto_regenerate: autoRegenerate
                })
            })
            const data = await response.json()
            if (data.success) {
                setMessage("Settings saved successfully!")
                fetchStatus()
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

    const handleGenerateSitemap = async () => {
        setGenerating(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/generate-sitemap.php`, {
                method: "POST"
            })
            const data = await response.json()
            if (data.success) {
                setMessage(`Sitemap generated successfully! ${data.url_count} URLs included.`)
                fetchStatus()
            } else {
                setMessage(data.message || "Failed to generate sitemap")
            }
        } catch (error) {
            console.error("Error generating sitemap:", error)
            setMessage("Error generating sitemap")
        } finally {
            setGenerating(false)
            setTimeout(() => setMessage(""), 5000)
        }
    }

    const formatDate = (dateString: string | null) => {
        if (!dateString) return "Never"
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Sitemap Management</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Generate and manage your website's XML sitemap for search engines.
                    </p>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") || message.includes("generated") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-12 h-12 border-4 border-purple-branding border-t-transparent animate-spin rounded-full" />
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {/* Settings Card */}
                        <div className="rounded-xl border border-border bg-steel/20 p-6 space-y-6">
                            <div className="flex items-center gap-2">
                                <FileText className="w-5 h-5 text-purple-branding" />
                                <h2 className="text-xl font-semibold text-white">Settings</h2>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-white">Base URL</Label>
                                    <Input
                                        value={baseUrl}
                                        onChange={(e) => setBaseUrl(e.target.value)}
                                        placeholder="https://example.com"
                                        className="font-mono"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Your website's base URL (without trailing slash)
                                    </p>
                                </div>

                                <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-black/20">
                                    <div className="space-y-0.5">
                                        <Label className="text-white text-base">Auto-Regenerate</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Automatically regenerate sitemap when content is published
                                        </p>
                                    </div>
                                    <Switch
                                        checked={autoRegenerate}
                                        onCheckedChange={setAutoRegenerate}
                                    />
                                </div>

                                <Button
                                    onClick={handleSaveSettings}
                                    disabled={saving}
                                    className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? "Saving..." : "Save Settings"}
                                </Button>
                            </div>
                        </div>

                        {/* Status Card */}
                        <div className="rounded-xl border border-border bg-steel/20 p-6 space-y-6">
                            <div className="flex items-center gap-2">
                                {status?.sitemap_exists ? (
                                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                                ) : (
                                    <XCircle className="w-5 h-5 text-amber-500" />
                                )}
                                <h2 className="text-xl font-semibold text-white">Status</h2>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                <div className="p-4 rounded-lg bg-black/20 border border-border">
                                    <p className="text-xs text-muted-foreground mb-1">Last Generated</p>
                                    <p className="text-white font-medium">{formatDate(status?.last_generated || null)}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-black/20 border border-border">
                                    <p className="text-xs text-muted-foreground mb-1">Total URLs</p>
                                    <p className="text-white font-medium text-2xl">{status?.url_count || 0}</p>
                                </div>
                                <div className="p-4 rounded-lg bg-black/20 border border-border">
                                    <p className="text-xs text-muted-foreground mb-1">Sitemap Status</p>
                                    <p className={`font-medium ${status?.sitemap_exists ? 'text-emerald-500' : 'text-amber-500'}`}>
                                        {status?.sitemap_exists ? 'Generated' : 'Not Generated'}
                                    </p>
                                </div>
                            </div>

                            {status?.sitemap_exists && (
                                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                    <ExternalLink className="w-4 h-4 text-blue-400" />
                                    <a
                                        href={status.sitemap_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-400 hover:text-blue-300 text-sm font-mono"
                                    >
                                        {status.sitemap_url}
                                    </a>
                                </div>
                            )}

                            <Button
                                onClick={handleGenerateSitemap}
                                disabled={generating}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
                            >
                                <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
                                {generating ? "Generating..." : "Regenerate Sitemap Now"}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}
