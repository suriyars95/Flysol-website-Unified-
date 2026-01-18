"use client"

import { Sidebar } from "@/components/admin/sidebar"
import { TopBar } from "@/components/admin/top-bar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect, useRef } from "react"
import { Save, Plus, Trash2, Edit, Eye, EyeOff, Bold, Italic, Type } from "lucide-react"

const API_BASE_URL = "/backend-api"

interface AboutContent {
    id: number
    badge_text: string
    title: string
    description: string
    points: string[]
    stats: { label: string, value: string }[]
    status: string
}

const emptyAbout: Omit<AboutContent, 'id'> = {
    badge_text: "About Flysol Tech",
    title: "",
    description: "",
    points: [],
    stats: [],
    status: "inactive"
}

export default function AboutPage() {
    const [abouts, setAbouts] = useState<AboutContent[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingAbout, setEditingAbout] = useState<AboutContent | null>(null)
    const [formData, setFormData] = useState<Omit<AboutContent, 'id'>>(emptyAbout)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    const titleRef = useRef<HTMLTextAreaElement>(null)
    const descRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        fetchAbouts()
    }, [])

    const fetchAbouts = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-all-abouts.php`)
            if (response.ok) {
                const data = await response.json()
                setAbouts(Array.isArray(data) ? data : [])
            }
        } catch (error) {
            console.error("Error fetching about data:", error)
            setMessage("Failed to load about data")
        } finally {
            setLoading(false)
        }
    }

    const handleOpenModal = (about?: AboutContent) => {
        if (about) {
            setEditingAbout(about)
            setFormData({
                badge_text: about.badge_text || "About Flysol Tech",
                title: about.title || "",
                description: about.description || "",
                points: Array.isArray(about.points) ? about.points : [],
                stats: Array.isArray(about.stats) ? about.stats : [],
                status: about.status || "inactive"
            })
        } else {
            setEditingAbout(null)
            setFormData({
                ...emptyAbout,
                points: ["Custom Software Development", "Enterprise-Grade Security", "Scalable Cloud Architecture", "AI-Powered Optimization"],
                stats: [
                    { label: "Years of Excellence", value: "5+" },
                    { label: "Client Satisfaction", value: "100%" },
                    { label: "Projects Delivered", value: "50+" },
                    { label: "Experts On Team", value: "15+" }
                ]
            })
        }
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingAbout(null)
        setFormData(emptyAbout)
    }

    const applyFormat = (field: 'title' | 'description', tag: 'b' | 'i' | 'g') => {
        const ref = field === 'title' ? titleRef : descRef
        const textarea = ref.current
        if (!textarea) return

        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const text = textarea.value
        const selectedText = text.substring(start, end)

        if (start === end) return // No selection

        const openTag = `[${tag}]`
        const closeTag = `[/${tag}]`
        const newText = text.substring(0, start) + openTag + selectedText + closeTag + text.substring(end)

        setFormData(prev => ({ ...prev, [field]: newText }))

        // Return focus and selection
        setTimeout(() => {
            textarea.focus()
            textarea.setSelectionRange(start, end + openTag.length + closeTag.length)
        }, 0)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage("")
        try {
            const payload = editingAbout
                ? { id: editingAbout.id, ...formData }
                : formData

            const endpoint = editingAbout ? 'update-about.php' : 'create-about.php'
            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                const result = await response.json()
                setMessage(result.message || `About content ${editingAbout ? 'updated' : 'created'} successfully!`)
                setTimeout(() => setMessage(""), 3000)
                handleCloseModal()
                fetchAbouts()
            } else {
                setMessage(`Failed to ${editingAbout ? 'update' : 'create'} about content`)
            }
        } catch (error) {
            console.error("Error saving about:", error)
            setMessage("Error saving about content")
        } finally {
            setSaving(false)
        }
    }

    const handleToggleStatus = async (about: AboutContent) => {
        try {
            const newStatus = about.status === 'active' ? 'inactive' : 'active'
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    table: "about_content",
                    id: about.id,
                    status: newStatus
                })
            })

            if (response.ok) {
                fetchAbouts()
            }
        } catch (error) {
            console.error("Error toggling status:", error)
        }
    }

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this version?")) return

        try {
            const response = await fetch(`${API_BASE_URL}/delete-about.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id })
            })

            if (response.ok) {
                setMessage("About version deleted successfully!")
                setTimeout(() => setMessage(""), 3000)
                fetchAbouts()
            }
        } catch (error) {
            console.error("Error deleting about:", error)
        }
    }

    // Dynamic Lists logic
    const updatePoint = (index: number, value: string) => {
        const newPoints = [...formData.points]
        newPoints[index] = value
        setFormData({ ...formData, points: newPoints })
    }

    const addPoint = () => setFormData({ ...formData, points: [...formData.points, ""] })
    const removePoint = (index: number) => setFormData({ ...formData, points: formData.points.filter((_, i) => i !== index) })

    const updateStat = (index: number, field: 'label' | 'value', value: string) => {
        const newStats = [...formData.stats]
        newStats[index] = { ...newStats[index], [field]: value }
        setFormData({ ...formData, stats: newStats })
    }

    const addStat = () => setFormData({ ...formData, stats: [...formData.stats, { label: "", value: "" }] })
    const removeStat = (index: number) => setFormData({ ...formData, stats: formData.stats.filter((_, i) => i !== index) })

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">About Page Content</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Manage "About Us" content versions. Only one can be active.
                        </p>
                    </div>
                    <Button
                        onClick={() => handleOpenModal()}
                        className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Add New Version
                    </Button>
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") || message.includes("created") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="w-12 h-12 border-4 border-purple-branding border-t-transparent animate-spin rounded-full" />
                    </div>
                ) : (
                    <div className="rounded-xl border border-border bg-steel/20 overflow-hidden text-left">
                        <table className="w-full">
                            <thead className="bg-steel/40 border-b border-border">
                                <tr>
                                    <th className="p-4 text-sm font-semibold text-white">Title Preview</th>
                                    <th className="p-4 text-sm font-semibold text-white">Badge</th>
                                    <th className="p-4 text-sm font-semibold text-white">Status</th>
                                    <th className="p-4 text-sm font-semibold text-white text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {abouts.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="p-8 text-center text-muted-foreground">
                                            No about content found.
                                        </td>
                                    </tr>
                                ) : (
                                    abouts.map((about) => (
                                        <tr key={about.id} className="border-b border-border hover:bg-white/5 transition-colors">
                                            <td className="p-4">
                                                <div className="font-medium text-white line-clamp-1 truncate max-w-md">{about.title}</div>
                                            </td>
                                            <td className="p-4">
                                                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-xs text-primary font-bold uppercase">
                                                    {about.badge_text}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <button
                                                    onClick={() => handleToggleStatus(about)}
                                                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${about.status === 'active'
                                                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                                        : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'
                                                        }`}
                                                >
                                                    {about.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                                                    {about.status === 'active' ? 'Active' : 'Draft'}
                                                </button>
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button onClick={() => handleOpenModal(about)} variant="outline" size="sm" className="gap-2">
                                                        <Edit className="w-4 h-4" /> Edit
                                                    </Button>
                                                    <Button onClick={() => handleDelete(about.id)} variant="outline" size="sm" className="gap-2 text-red-500 hover:text-red-600 border-red-500/20 hover:bg-red-500/10">
                                                        <Trash2 className="w-4 h-4" /> Delete
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-xl border border-border max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-border flex justify-between items-center bg-card/95 sticky top-0 z-10 backdrop-blur-md">
                            <h2 className="text-2xl font-bold text-foreground">
                                {editingAbout ? 'Edit About Content' : 'Add New About version'}
                            </h2>
                            <button onClick={handleCloseModal} className="text-muted-foreground hover:text-foreground">
                                <Plus className="w-6 h-6 rotate-45" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-8">

                            {/* Header Section */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground uppercase tracking-wider opacity-60">Badge Text</label>
                                    <Input
                                        value={formData.badge_text}
                                        onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })}
                                        placeholder="e.g., About Flysol Tech"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground uppercase tracking-wider opacity-60">Status</label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            {/* Title with Formatting */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium text-foreground uppercase tracking-wider opacity-60">Main Title</label>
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
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    placeholder="Use [b]text[/b] for bold, [i]text[/i] for italic, [g]text[/g] for gradient."
                                    rows={3}
                                    required
                                    className="font-mono text-base"
                                />
                            </div>

                            {/* Description with Formatting */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-sm font-medium text-foreground uppercase tracking-wider opacity-60">Description Body</label>
                                    <div className="flex gap-1 bg-background/50 p-1 rounded-md border border-border">
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('description', 'b')} title="Bold">
                                            <Bold className="w-4 h-4" />
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('description', 'i')} title="Italic">
                                            <Italic className="w-4 h-4" />
                                        </Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-primary" onClick={() => applyFormat('description', 'g')} title="Gradient">
                                            <Type className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                                <Textarea
                                    ref={descRef}
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={4}
                                    className="font-mono"
                                />
                            </div>

                            {/* Features Points */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-border pb-2">
                                    <h3 className="text-lg font-bold text-foreground">Features / Points</h3>
                                    <Button type="button" size="sm" onClick={addPoint} variant="outline" className="gap-2">
                                        <Plus className="w-4 h-4" /> Add Point
                                    </Button>
                                </div>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {formData.points.map((point, index) => (
                                        <div key={index} className="flex gap-2 group">
                                            <Input
                                                value={point}
                                                onChange={(e) => updatePoint(index, e.target.value)}
                                                placeholder={`Feature ${index + 1}`}
                                                className="bg-background"
                                            />
                                            <Button type="button" size="icon" variant="ghost" onClick={() => removePoint(index)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-border pb-2">
                                    <h3 className="text-lg font-bold text-foreground">Statistics</h3>
                                    <Button type="button" size="sm" onClick={addStat} variant="outline" className="gap-2">
                                        <Plus className="w-4 h-4" /> Add Stat
                                    </Button>
                                </div>
                                <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                                    {formData.stats.map((stat, index) => (
                                        <div key={index} className="flex gap-3 group items-end bg-muted/20 p-4 rounded-lg border border-border/50">
                                            <div className="flex-1 space-y-2">
                                                <label className="text-[10px] uppercase font-bold text-muted-foreground">Value (e.g. 5+)</label>
                                                <Input value={stat.value} onChange={(e) => updateStat(index, 'value', e.target.value)} placeholder="5+" />
                                            </div>
                                            <div className="flex-[2] space-y-2">
                                                <label className="text-[10px] uppercase font-bold text-muted-foreground">Label (e.g. Years)</label>
                                                <Input value={stat.label} onChange={(e) => updateStat(index, 'label', e.target.value)} placeholder="Years of Exp" />
                                            </div>
                                            <Button type="button" size="icon" variant="ghost" onClick={() => removeStat(index)} className="text-red-500 mb-0.5">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="flex justify-end gap-3 pt-8 border-t border-border bg-card/95 sticky bottom-0 z-10 backdrop-blur-md pb-6 container-fluid">
                                <Button type="button" onClick={handleCloseModal} variant="outline" className="min-w-[100px]">
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={saving} className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2 min-w-[150px]">
                                    <Save className="w-4 h-4" />
                                    {saving ? "Saving..." : editingAbout ? "Update Version" : "Save Content"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
