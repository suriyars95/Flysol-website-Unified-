"use client"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect } from "react"
import { Save, Globe, Loader2 } from "lucide-react"

const API_BASE_URL = "/backend-api"

interface SEOSettings {
    site_title: string
    meta_description: string
    keywords: string
    og_image_url: string
    canonical_url: string
    gsc_code: string
    bing_code: string
}

const defaultSettings: SEOSettings = {
    site_title: "",
    meta_description: "",
    keywords: "",
    og_image_url: "",
    canonical_url: "",
    gsc_code: "",
    bing_code: ""
}

export default function SEOSettingsPage() {
    const [settings, setSettings] = useState<SEOSettings>(defaultSettings)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    useEffect(() => {
        fetchSettings()
    }, [])

    const fetchSettings = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-seo-settings.php`)
            if (response.ok) {
                const data = await response.json()
                setSettings(data)
            }
        } catch (error) {
            console.error("Error fetching SEO settings:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-seo-settings.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings)
            })

            if (response.ok) {
                const result = await response.json()
                setMessage(result.message || "SEO settings updated successfully!")
                setTimeout(() => setMessage(""), 3000)
            } else {
                setMessage("Failed to update SEO settings")
            }
        } catch (error) {
            console.error("Error saving SEO settings:", error)
            setMessage("Error saving SEO settings")
        } finally {
            setSaving(false)
        }
    }

    const handleChange = (field: keyof SEOSettings, value: string) => {
        setSettings(prev => ({ ...prev, [field]: value }))
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-purple-branding/10 border border-purple-branding/20">
                            <Globe className="w-6 h-6 text-purple-branding" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white tracking-tight text-left">Global SEO Settings</h1>
                            <p className="text-muted-foreground mt-1 text-sm text-left">
                                Configure global search engine optimization parameters.
                            </p>
                        </div>
                    </div>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg text-left ${message.includes("success") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="w-12 h-12 text-purple-branding animate-spin" />
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="bg-steel/20 border border-border rounded-xl p-8 space-y-8 shadow-xl max-w-4xl">
                        {/* General SEO */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-white border-b border-border pb-2 text-left">General SEO</h3>
                            <div className="space-y-4 text-left">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Site Title</label>
                                    <Input
                                        value={settings.site_title}
                                        onChange={(e) => handleChange("site_title", e.target.value)}
                                        placeholder="e.g., Flysol Technology"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Meta Description</label>
                                    <Textarea
                                        value={settings.meta_description}
                                        onChange={(e) => handleChange("meta_description", e.target.value)}
                                        placeholder="Enter a compelling description for search engines..."
                                        rows={3}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Keywords (Comma separated)</label>
                                    <Input
                                        value={settings.keywords}
                                        onChange={(e) => handleChange("keywords", e.target.value)}
                                        placeholder="e.g., IT, Software, Development, AI"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* URL & Images */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-white border-b border-border pb-2 text-left">URLs & Media</h3>
                            <div className="grid md:grid-cols-2 gap-6 text-left">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Default OG Image URL</label>
                                    <Input
                                        value={settings.og_image_url}
                                        onChange={(e) => handleChange("og_image_url", e.target.value)}
                                        placeholder="https://example.com/og-image.jpg"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Canonical Base URL</label>
                                    <Input
                                        value={settings.canonical_url}
                                        onChange={(e) => handleChange("canonical_url", e.target.value)}
                                        placeholder="https://flysol.tech"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Webmaster Tools */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-white border-b border-border pb-2 text-left">Search Consoles</h3>
                            <div className="grid md:grid-cols-2 gap-6 text-left">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Google Verification Code</label>
                                    <Input
                                        value={settings.gsc_code}
                                        onChange={(e) => handleChange("gsc_code", e.target.value)}
                                        placeholder="google-site-verification=..."
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-white uppercase tracking-wider opacity-60">Bing Verification Code</label>
                                    <Input
                                        value={settings.bing_code}
                                        onChange={(e) => handleChange("bing_code", e.target.value)}
                                        placeholder="MSValidate.01=..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-6 border-t border-border">
                            <Button
                                type="submit"
                                disabled={saving}
                                className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2 min-w-[200px]"
                            >
                                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                {saving ? "Saving Changes..." : "Save SEO Settings"}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </>
    )
}
