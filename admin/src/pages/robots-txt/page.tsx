"use client"


import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect } from "react"
import { Save, RotateCcw, ExternalLink, FileCode, Info } from "lucide-react"

const API_BASE_URL = "/backend-api"

const DEFAULT_ROBOTS_TXT = `User-agent: *
Disallow: /admin
Disallow: /api
Disallow: /backend-api
Allow: /

# Sitemap
Sitemap: {BASE_URL}/sitemap.xml

# Crawl-delay (optional, uncomment if needed)
# Crawl-delay: 10`

export default function RobotsTxtPage() {
    const [content, setContent] = useState("")
    const [baseUrl, setBaseUrl] = useState("")
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    useEffect(() => {
        fetchRobotsTxt()
    }, [])

    const fetchRobotsTxt = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-robots-txt.php`)
            const data = await response.json()
            if (data.success) {
                setContent(data.content || DEFAULT_ROBOTS_TXT)
                setBaseUrl(data.base_url)
            }
        } catch (error) {
            console.error("Error fetching robots.txt:", error)
            setContent(DEFAULT_ROBOTS_TXT)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        setSaving(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-robots-txt.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content })
            })
            const data = await response.json()
            if (data.success) {
                setMessage("Robots.txt saved successfully!")
            } else {
                setMessage(data.message || "Failed to save robots.txt")
            }
        } catch (error) {
            console.error("Error saving robots.txt:", error)
            setMessage("Error saving robots.txt")
        } finally {
            setSaving(false)
            setTimeout(() => setMessage(""), 3000)
        }
    }

    const handleReset = () => {
        if (confirm("Are you sure you want to reset to default template? This will discard your current changes.")) {
            setContent(DEFAULT_ROBOTS_TXT)
            setMessage("Reset to default template. Click Save to apply changes.")
            setTimeout(() => setMessage(""), 3000)
        }
    }

    const lineCount = content.split('\n').length
    const charCount = content.length

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Robots.txt Editor</h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Configure crawling rules for search engine bots.
                    </p>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-amber-500/10 border border-amber-500/20 text-amber-500"}`}>
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-12 h-12 border-4 border-purple-branding border-t-transparent animate-spin rounded-full" />
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {/* Syntax Guide */}
                        <div className="rounded-xl border border-border bg-blue-500/10 p-6 space-y-4">
                            <div className="flex items-center gap-2">
                                <Info className="w-5 h-5 text-blue-400" />
                                <h2 className="text-lg font-semibold text-blue-400">Syntax Guide</h2>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                                <div>
                                    <code className="text-blue-300 font-mono">User-agent: *</code>
                                    <p className="text-blue-200/70 mt-1">Target all bots (use specific bot names to target individual crawlers)</p>
                                </div>
                                <div>
                                    <code className="text-blue-300 font-mono">Disallow: /path</code>
                                    <p className="text-blue-200/70 mt-1">Block access to a specific path or directory</p>
                                </div>
                                <div>
                                    <code className="text-blue-300 font-mono">Allow: /path</code>
                                    <p className="text-blue-200/70 mt-1">Explicitly allow access to a path</p>
                                </div>
                                <div>
                                    <code className="text-blue-300 font-mono">Sitemap: URL</code>
                                    <p className="text-blue-200/70 mt-1">Specify sitemap location for crawlers</p>
                                </div>
                            </div>
                            <div className="pt-2 border-t border-blue-500/20">
                                <p className="text-xs text-blue-200/70">
                                    <strong className="text-blue-300">Tip:</strong> Use <code className="text-blue-300 font-mono">{"{BASE_URL}"}</code> as a placeholder for your base URL. It will be automatically replaced when served.
                                </p>
                            </div>
                        </div>

                        {/* Editor */}
                        <div className="rounded-xl border border-border bg-steel/20 p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <FileCode className="w-5 h-5 text-purple-branding" />
                                    <h2 className="text-xl font-semibold text-white">Editor</h2>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    Lines: {lineCount} | Characters: {charCount}
                                </div>
                            </div>

                            <Textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="font-mono text-sm min-h-[400px] bg-black/40 border-border"
                                placeholder="Enter robots.txt content..."
                            />

                            <div className="flex gap-3">
                                <Button
                                    onClick={handleReset}
                                    variant="outline"
                                    className="gap-2"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Reset to Default
                                </Button>
                                <Button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? "Saving..." : "Save Changes"}
                                </Button>
                            </div>
                        </div>

                        {/* Live URL */}
                        <div className="rounded-xl border border-border bg-steel/20 p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-medium text-white mb-1">Live URL</h3>
                                    <p className="text-xs text-muted-foreground">
                                        Your robots.txt is served at this URL
                                    </p>
                                </div>
                                <a
                                    href={`${baseUrl}/robots.txt`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    View robots.txt
                                </a>
                            </div>
                            <div className="mt-3 p-3 rounded-lg bg-black/20 border border-border">
                                <code className="text-sm text-muted-foreground font-mono">
                                    {baseUrl}/robots.txt
                                </code>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}
