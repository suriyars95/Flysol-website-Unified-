"use client"


import { Button } from "@/components/ui/button"
import { Plus, Save } from "lucide-react"
import { useState, useEffect } from "react"
import { SEOTab, type SEOData } from "@/components/admin/seo-tab"

const API_BASE_URL = "/backend-api"

export default function ContactPage() {
    const [activeTab, setActiveTab] = useState<"locations" | "seo">("locations")
    const [seoData, setSeoData] = useState<SEOData>({
        seo_title: "",
        meta_description: "",
        focus_keywords: "",
        slug: "contact",
        canonical_url: "",
        no_index: false
    })
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    useEffect(() => {
        fetchPageSeo()
    }, [])

    const fetchPageSeo = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/get-page-seo.php?page=contact`)
            const data = await response.json()
            if (data.success) {
                setSeoData({
                    seo_title: data.seo_title || "",
                    meta_description: data.meta_description || "",
                    focus_keywords: data.focus_keywords || "",
                    slug: data.slug || "contact",
                    canonical_url: data.canonical_url || "",
                    no_index: data.no_index == 1
                })
            }
        } catch (error) {
            console.error("Error fetching SEO:", error)
        }
    }

    const handleSavePageSeo = async () => {
        setSaving(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-page-seo.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    page_identifier: "contact",
                    ...seoData,
                    no_index: seoData.no_index ? 1 : 0
                })
            })

            if (response.ok) {
                setMessage("SEO settings updated successfully!")
                setTimeout(() => setMessage(""), 3000)
            } else {
                setMessage("Failed to update SEO settings")
            }
        } catch (error) {
            console.error("Error saving SEO:", error)
            setMessage("Error saving SEO")
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Contact Information</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {activeTab === "locations" ? "Manage various office locations and contact details." : "Manage SEO settings for the contact page."}
                        </p>
                    </div>

                    <div className="flex bg-steel/20 p-1 rounded-lg border border-border">
                        <button
                            onClick={() => setActiveTab("locations")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "locations" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            Locations
                        </button>
                        <button
                            onClick={() => setActiveTab("seo")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "seo" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            SEO Settings
                        </button>
                    </div>

                    {activeTab === "locations" && (
                        <Button className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2">
                            <Plus className="w-4 h-4" />
                            Add New Location
                        </Button>
                    )}
                    {activeTab === "seo" && (
                        <Button
                            onClick={handleSavePageSeo}
                            disabled={saving}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
                        >
                            <Save className="w-4 h-4" />
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    )}
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {activeTab === "locations" ? (
                    <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/10">
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Office / Location Name</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Email</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Phone</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Status</th>
                                    <th className="px-6 py-4 text-right"></th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                        No locations found. Click "Add New Location" to add office details.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* Page SEO */
                    <div className="max-w-4xl mx-auto">
                        <SEOTab
                            data={seoData}
                            onChange={(field, value) => setSeoData(prev => ({ ...prev, [field]: value }))}
                        />
                    </div>
                )}
            </div>
        </>
    )
}
