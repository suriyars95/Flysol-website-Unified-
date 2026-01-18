"use client"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect, useRef } from "react"
import { Save, Plus, Trash2, Edit, Eye, EyeOff, Bold, Italic, Type } from "lucide-react"
import { SEOTab, type SEOData } from "@/components/admin/seo-tab"
import { DeleteConfirmationModal } from "@/components/admin/delete-confirmation-modal"

const API_BASE_URL = "/backend-api"

interface HeroData {
    id: number
    badge_text: string
    title: string
    description: string
    primary_cta_text: string
    primary_cta_link: string
    secondary_cta_text: string
    secondary_cta_link: string
    status: string
}

const emptyHero: Omit<HeroData, 'id'> = {
    badge_text: "",
    title: "",
    description: "",
    primary_cta_text: "",
    primary_cta_link: "",
    secondary_cta_text: "",
    secondary_cta_link: "",
    status: "inactive"
}

export default function HomePage() {
    const [activeTab, setActiveTab] = useState<"hero" | "seo">("hero")

    // SEO State
    const [seoData, setSeoData] = useState<SEOData>({
        seo_title: "",
        meta_description: "",
        focus_keywords: "",
        slug: "home",
        canonical_url: "",
        no_index: false
    })
    const [seoLoading, setSeoLoading] = useState(false)

    // Hero State
    const [heroes, setHeroes] = useState<HeroData[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingHero, setEditingHero] = useState<HeroData | null>(null)
    const [formData, setFormData] = useState<Omit<HeroData, 'id'>>(emptyHero)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    // Delete State
    const [deleteId, setDeleteId] = useState<number | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const titleRef = useRef<HTMLTextAreaElement>(null)
    const descRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        fetchHeroes()
        fetchSeo()
    }, [])

    const fetchHeroes = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-home-heroes.php`)
            if (response.ok) {
                const data = await response.json()
                setHeroes(Array.isArray(data) ? data : [])
            }
        } catch (error) {
            console.error("Error fetching hero data:", error)
            setMessage("Failed to load hero data")
        } finally {
            setLoading(false)
        }
    }

    const fetchSeo = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/get-page-seo.php?page=home`)
            const text = await response.text()
            try {
                const data = JSON.parse(text)
                if (data.success) {
                    setSeoData({
                        seo_title: data.seo_title || "",
                        meta_description: data.meta_description || "",
                        focus_keywords: data.focus_keywords || "",
                        slug: data.slug || "home",
                        canonical_url: data.canonical_url || "",
                        no_index: data.no_index == 1
                    })
                }
            } catch (e) {
                console.error("Error parsing SEO JSON:", e, "Response text:", text.substring(0, 500))
                setMessage(`Error: API returned HTML instead of JSON. Check console for details. Start of response: ${text.substring(0, 100)}...`)
            }
        } catch (error) {
            console.error("Error fetching SEO:", error)
        }
    }

    const handleSaveSeo = async () => {
        setSaving(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-page-seo.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    page_identifier: "home",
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

    const handleOpenModal = (hero?: HeroData) => {
        if (hero) {
            setEditingHero(hero)
            setFormData({
                badge_text: hero.badge_text || "",
                title: hero.title || "",
                description: hero.description || "",
                primary_cta_text: hero.primary_cta_text || "",
                primary_cta_link: hero.primary_cta_link || "",
                secondary_cta_text: hero.secondary_cta_text || "",
                secondary_cta_link: hero.secondary_cta_link || "",
                status: hero.status || "inactive"
            })
        } else {
            setEditingHero(null)
            setFormData(emptyHero)
        }
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingHero(null)
        setFormData(emptyHero)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const title = formData.title || ""
        const lineCount = title.split('\n').length

        if (title.length > 100) {
            setMessage("Error: Title exceeds 100 characters.")
            return
        }

        if (lineCount > 4) {
            setMessage("Error: Title exceeds 4 visual lines.")
            return
        }

        setSaving(true)
        setMessage("")
        try {
            const payload = editingHero
                ? { id: editingHero.id, ...formData }
                : formData

            const endpoint = editingHero ? 'update-home-hero.php' : 'create-home-hero.php'
            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                const result = await response.json()
                setMessage(result.message || `Hero section ${editingHero ? 'updated' : 'created'} successfully!`)
                setTimeout(() => setMessage(""), 3000)
                handleCloseModal()
                fetchHeroes()
            } else {
                setMessage(`Failed to ${editingHero ? 'update' : 'create'} hero section`)
            }
        } catch (error) {
            console.error("Error saving hero:", error)
            setMessage("Error saving hero section")
        } finally {
            setSaving(false)
        }
    }

    const handleToggleStatus = async (hero: HeroData) => {
        try {
            const newStatus = hero.status === 'active' ? 'inactive' : 'active'
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    table: "home_hero",
                    id: hero.id,
                    status: newStatus
                })
            })

            if (response.ok) {
                fetchHeroes()
            }
        } catch (error) {
            console.error("Error toggling status:", error)
        }
    }

    const handleDelete = (id: number) => {
        setDeleteId(id)
    }

    const confirmDelete = async () => {
        if (!deleteId) return
        setIsDeleting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/delete-home-hero.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: deleteId })
            })

            if (response.ok) {
                setMessage("Hero deleted successfully!")
                setTimeout(() => setMessage(""), 3000)
                fetchHeroes()
            } else {
                setMessage("Failed to delete hero")
            }
        } catch (error) {
            console.error("Error deleting hero:", error)
            setMessage("Error deleting hero")
        } finally {
            setIsDeleting(false)
            setDeleteId(null)
        }
    }

    const handleChange = (field: keyof Omit<HeroData, 'id'>, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
    }

    const applyFormat = (field: 'title' | 'description', tag: 'b' | 'i' | 'g') => {
        const ref = field === 'title' ? titleRef : descRef
        const textarea = ref.current
        if (!textarea) return

        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const text = textarea.value
        const selectedText = text.substring(start, end)

        if (start === end) return

        const openTag = `[${tag}]`
        const closeTag = `[/${tag}]`
        const newText = text.substring(0, start) + openTag + selectedText + closeTag + text.substring(end)

        setFormData(prev => ({ ...prev, [field]: newText }))

        setTimeout(() => {
            textarea.focus()
            textarea.setSelectionRange(start, end + openTag.length + closeTag.length)
        }, 0)
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Home Page</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {activeTab === "hero" ? "Manage multiple hero versions." : "Manage SEO settings for the home page."}
                        </p>
                    </div>

                    <div className="flex bg-steel/20 p-1 rounded-lg border border-border">
                        <button
                            onClick={() => setActiveTab("hero")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "hero" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            Hero Content
                        </button>
                        <button
                            onClick={() => setActiveTab("seo")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "seo" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            SEO Settings
                        </button>
                    </div>

                    {activeTab === "hero" && (
                        <Button
                            onClick={() => handleOpenModal()}
                            className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Add New Hero
                        </Button>
                    )}
                    {activeTab === "seo" && (
                        <Button
                            onClick={handleSaveSeo}
                            disabled={saving}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
                        >
                            <Save className="w-4 h-4" />
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    )}
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") || message.includes("created") || message.includes("updated") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {activeTab === "hero" ? (
                    loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="w-12 h-12 border-4 border-purple-branding border-t-transparent animate-spin rounded-full" />
                        </div>
                    ) : (
                        <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-steel/40 border-b border-border">
                                    <tr>
                                        <th className="p-4 text-sm font-semibold text-white">Title</th>
                                        <th className="p-4 text-sm font-semibold text-white">Badge</th>
                                        <th className="p-4 text-sm font-semibold text-white">Status</th>
                                        <th className="p-4 text-sm font-semibold text-white text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {heroes.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="p-8 text-center text-muted-foreground">
                                                No hero content found. Click "Add New Hero" to create one.
                                            </td>
                                        </tr>
                                    ) : (
                                        heroes.map((hero) => (
                                            <tr key={hero.id} className="border-b border-border hover:bg-white/5 transition-colors">
                                                <td className="p-4">
                                                    <div className="font-medium text-white line-clamp-1">{hero.title}</div>
                                                    <div className="text-xs text-muted-foreground line-clamp-1">{hero.description}</div>
                                                </td>
                                                <td className="p-4">
                                                    <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-xs text-primary font-bold uppercase tracking-wider">
                                                        {hero.badge_text}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <button
                                                        onClick={() => handleToggleStatus(hero)}
                                                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${hero.status === 'active'
                                                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                                            : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'
                                                            }`}
                                                    >
                                                        {hero.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                                                        {hero.status === 'active' ? 'Active' : 'Draft'}
                                                    </button>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button
                                                            onClick={() => handleOpenModal(hero)}
                                                            variant="outline"
                                                            size="sm"
                                                            className="gap-2"
                                                        >
                                                            <Edit className="w-4 h-4" />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            onClick={() => handleDelete(hero.id)}
                                                            variant="outline"
                                                            size="sm"
                                                            className="gap-2 text-red-500 hover:text-red-600 border-red-500/20 hover:bg-red-500/10"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )
                ) : (
                    <div className="max-w-4xl mx-auto">
                        <SEOTab
                            data={seoData}
                            onChange={(field, value) => setSeoData(prev => ({ ...prev, [field]: value }))}
                        />
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-border flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-foreground">
                                {editingHero ? 'Edit Hero Section' : 'Add New Hero'}
                            </h2>
                            <button onClick={handleCloseModal} className="text-muted-foreground hover:text-foreground">
                                <Plus className="w-6 h-6 rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {/* Badge Text */}
                            <div className="space-y-2 text-left">
                                <label className="text-sm font-medium text-foreground">Badge Text</label>
                                <Input
                                    value={formData.badge_text}
                                    onChange={(e) => handleChange("badge_text", e.target.value)}
                                    placeholder="e.g., Next-Gen Solutions"
                                    required
                                />
                            </div>

                            {/* Title */}
                            <div className="space-y-2 text-left">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium text-foreground">Title</label>
                                    <div className="flex gap-1 bg-background/50 p-1 rounded-md border border-border">
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('title', 'b')} title="Bold [b]">
                                            <Bold className="w-4 h-4" />
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('title', 'i')} title="Italic [i]">
                                            <Italic className="w-4 h-4" />
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-primary" onClick={() => applyFormat('title', 'g')} title="Gradient Highlight [g]">
                                            <Type className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                                <Textarea
                                    ref={titleRef}
                                    value={formData.title}
                                    onChange={(e) => handleChange("title", e.target.value)}
                                    placeholder="Enter title here. Use [b]...[/b], [i]...[/i], or [g]...[/g]"
                                    rows={4}
                                    required
                                    className="font-mono text-sm leading-relaxed"
                                />
                                <div className="flex justify-between">
                                    <p className="text-xs text-muted-foreground">
                                        Max 100 characters, max 4 lines.
                                    </p>
                                    <p className={`text-xs ${(formData.title?.length || 0) > 100 ? 'text-red-500 font-bold' : 'text-muted-foreground'
                                        }`}>
                                        {formData.title?.length || 0}/100 chars
                                    </p>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="space-y-2 text-left">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium text-foreground">Description</label>
                                    <div className="flex gap-1 bg-background/50 p-1 rounded-md border border-border">
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('description', 'b')} title="Bold [b]">
                                            <Bold className="w-4 h-4" />
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('description', 'i')} title="Italic [i]">
                                            <Italic className="w-4 h-4" />
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-primary" onClick={() => applyFormat('description', 'g')} title="Gradient Highlight [g]">
                                            <Type className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                                <Textarea
                                    ref={descRef}
                                    value={formData.description}
                                    onChange={(e) => handleChange("description", e.target.value)}
                                    placeholder="Enter description..."
                                    rows={3}
                                    required
                                />
                            </div>

                            {/* Primary CTA */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2 text-left">
                                    <label className="text-sm font-medium text-foreground">Primary Button Text</label>
                                    <Input
                                        value={formData.primary_cta_text}
                                        onChange={(e) => handleChange("primary_cta_text", e.target.value)}
                                        placeholder="e.g., Get Started"
                                        required
                                    />
                                </div>
                                <div className="space-y-2 text-left">
                                    <label className="text-sm font-medium text-foreground">Primary Button Link</label>
                                    <Input
                                        value={formData.primary_cta_link}
                                        onChange={(e) => handleChange("primary_cta_link", e.target.value)}
                                        placeholder="e.g., /contact"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Secondary CTA */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2 text-left">
                                    <label className="text-sm font-medium text-foreground">Secondary Button Text</label>
                                    <Input
                                        value={formData.secondary_cta_text}
                                        onChange={(e) => handleChange("secondary_cta_text", e.target.value)}
                                        placeholder="e.g., Learn More"
                                    />
                                </div>
                                <div className="space-y-2 text-left">
                                    <label className="text-sm font-medium text-foreground">Secondary Button Link</label>
                                    <Input
                                        value={formData.secondary_cta_link}
                                        onChange={(e) => handleChange("secondary_cta_link", e.target.value)}
                                        placeholder="e.g., /about"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                                <Button type="button" variant="outline" onClick={handleCloseModal}>
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-purple-branding hover:bg-purple-branding/90 text-white"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : (editingHero ? "Update Hero" : "Create Hero")}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <DeleteConfirmationModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Delete Hero Section"
                description="Are you sure you want to delete this hero section? This action cannot be undone."
                isDeleting={isDeleting}
            />
        </>
    )
}
