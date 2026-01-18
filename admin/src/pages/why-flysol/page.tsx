"use client"


import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState, useEffect, useRef } from "react"
import { Plus, Trash2, Pencil, Bold, Italic, Type } from "lucide-react"
import { DeleteConfirmationModal } from "@/components/admin/delete-confirmation-modal"

const API_BASE_URL = "/backend-api"

interface Reason {
    icon: string
    title: string
    description: string
}

interface WhyFlysolContent {
    id: number
    badge_text: string
    title: string
    description: string
    stats: { label: string, value: string }[]
    reasons: Reason[]
    status: string
}

const emptyWhy: Omit<WhyFlysolContent, 'id'> = {
    badge_text: "Why Flysol Tech?",
    title: "",
    description: "",
    stats: [],
    reasons: [],
    status: "inactive"
}

export default function WhyFlysolPage() {
    const [whys, setWhys] = useState<WhyFlysolContent[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingWhy, setEditingWhy] = useState<WhyFlysolContent | null>(null)
    const [formData, setFormData] = useState<Omit<WhyFlysolContent, 'id'>>(emptyWhy)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")

    // Delete State
    const [deleteId, setDeleteId] = useState<number | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const titleRef = useRef<HTMLTextAreaElement>(null)
    const descRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        fetchWhys()
    }, [])

    const fetchWhys = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-all-why-flysols.php`)
            if (response.ok) {
                const data = await response.json()
                setWhys(Array.isArray(data) ? data : [])
            }
        } catch (error) {
            console.error("Error fetching why content:", error)
            setMessage("Failed to load content")
        } finally {
            setLoading(false)
        }
    }

    const handleOpenModal = (why?: WhyFlysolContent) => {
        if (why) {
            setEditingWhy(why)
            setFormData({
                badge_text: why.badge_text || "Why Flysol Tech?",
                title: why.title || "",
                description: why.description || "",
                stats: Array.isArray(why.stats) ? why.stats : [],
                reasons: Array.isArray(why.reasons) ? why.reasons : [],
                status: why.status || "inactive"
            })
        } else {
            setEditingWhy(null)
            setFormData({
                ...emptyWhy,
                stats: [
                    { label: "Retention Rate", value: "98%" },
                    { label: "Enterprise Clients", value: "50+" }
                ],
                reasons: [
                    { icon: "Users", title: "Expert Team", description: "A dedicated team of senior developers and architects ready to tackle complex challenges." },
                    { icon: "Rocket", title: "Modern Tech", description: "We leverage the latest frameworks and tools to ensure your solution is future-proof." },
                    { icon: "ShieldCheck", title: "Security First", description: "Enterprise-grade security standards integrated into every layer of development." },
                    { icon: "Clock", title: "24/7 Support", description: "Round-the-clock technical support to keep your business running smoothly without interruption." }
                ]
            })
        }
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingWhy(null)
        setFormData(emptyWhy)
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const payload = editingWhy
                ? { id: editingWhy.id, ...formData }
                : formData

            const endpoint = editingWhy ? 'update-why-flysol.php' : 'create-why-flysol.php'
            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                setMessage("Saved successfully!")
                setTimeout(() => setMessage(""), 3000)
                handleCloseModal()
                fetchWhys()
            }
        } catch (error) {
            console.error("Error saving:", error)
        } finally {
            setSaving(false)
        }
    }

    const handleToggleStatus = async (why: WhyFlysolContent) => {
        try {
            const newStatus = why.status === 'active' ? 'inactive' : 'active'
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    table: "why_flysol_content",
                    id: why.id,
                    status: newStatus
                })
            })

            if (response.ok) fetchWhys()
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
            const response = await fetch(`${API_BASE_URL}/delete-why-flysol.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: deleteId })
            })
            if (response.ok) fetchWhys()
        } catch (error) {
            console.error("Error deleting:", error)
        } finally {
            setIsDeleting(false)
            setDeleteId(null)
        }
    }

    // Dynamic Lists logic
    const updateStat = (index: number, field: 'label' | 'value', value: string) => {
        const newStats = [...formData.stats]
        newStats[index] = { ...newStats[index], [field]: value }
        setFormData({ ...formData, stats: newStats })
    }
    const addStat = () => setFormData({ ...formData, stats: [...formData.stats, { label: "", value: "" }] })
    const removeStat = (index: number) => setFormData({ ...formData, stats: formData.stats.filter((_, i) => i !== index) })

    const updateReason = (index: number, field: keyof Reason, value: string) => {
        const newReasons = [...formData.reasons]
        newReasons[index] = { ...newReasons[index], [field]: value }
        setFormData({ ...formData, reasons: newReasons })
    }
    const addReason = () => setFormData({ ...formData, reasons: [...formData.reasons, { icon: "CircleHelp", title: "", description: "" }] })
    const removeReason = (index: number) => setFormData({ ...formData, reasons: formData.reasons.filter((_, i) => i !== index) })

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Why Flysol Management</h1>
                        <p className="text-muted-foreground mt-1 text-sm">Design the reasons choosing Flysol. Only one active version allowed.</p>
                    </div>
                    <Button onClick={() => handleOpenModal()} className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2">
                        <Plus className="w-4 h-4" /> Add New Version
                    </Button>
                </div>

                {message && <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">{message}</div>}

                {loading ? (
                    <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-primary border-t-transparent animate-spin rounded-full" /></div>
                ) : (
                    <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-steel/40 border-b border-border">
                                <tr>
                                    <th className="p-4 text-sm font-semibold text-white">Title Preview</th>
                                    <th className="p-4 text-sm font-semibold text-white">Reasons</th>
                                    <th className="p-4 text-sm font-semibold text-white text-center">Status</th>
                                    <th className="p-4 text-sm font-semibold text-white text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {whys.map((why) => (
                                    <tr key={why.id} className="border-b border-border hover:bg-white/5 transition-colors text-left">
                                        <td className="p-4 font-medium text-white truncate max-w-xs">{why.title}</td>
                                        <td className="p-4 text-muted-foreground text-xs">{why.reasons.length} cards</td>
                                        <td className="p-4 text-center">
                                            <button onClick={() => handleToggleStatus(why)} className={`px-3 py-1 rounded-full text-xs font-medium border ${why.status === 'active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-gray-500/10 text-gray-500 border-gray-500/20'}`}>
                                                {why.status === 'active' ? 'Active' : 'Draft'}
                                            </button>
                                        </td>
                                        <td className="p-4 text-right flex items-center justify-end gap-2">
                                            <Button onClick={() => handleOpenModal(why)} variant="outline" size="sm"><Pencil className="w-4 h-4" /></Button>
                                            <Button onClick={() => handleDelete(why.id)} variant="outline" size="sm" className="text-red-500 border-red-500/20"><Trash2 className="w-4 h-4" /></Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-xl border border-border max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-border flex justify-between items-center sticky top-0 bg-card/95 z-10 backdrop-blur-md">
                            <h2 className="text-xl font-bold text-foreground">{editingWhy ? 'Edit Why Flysol' : 'New Why Flysol Version'}</h2>
                            <button onClick={handleCloseModal} className="text-muted-foreground hover:text-foreground"><Plus className="w-6 h-6 rotate-45" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-8 animate-in fade-in duration-300">

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs uppercase font-bold text-muted-foreground">Badge Text</label>
                                    <Input value={formData.badge_text} onChange={(e) => setFormData({ ...formData, badge_text: e.target.value })} />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs uppercase font-bold text-muted-foreground">Status</label>
                                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full bg-background border border-input h-10 px-3 py-2 text-sm text-foreground rounded-md">
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs uppercase font-bold text-muted-foreground">Main Title</label>
                                    <div className="flex gap-1 bg-background/50 p-1 rounded-md border border-border">
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('title', 'b')}><Bold className="w-4 h-4" /></Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('title', 'i')}><Italic className="w-4 h-4" /></Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-primary" onClick={() => applyFormat('title', 'g')}><Type className="w-4 h-4" /></Button>
                                    </div>
                                </div>
                                <Textarea ref={titleRef} value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} rows={2} required className="font-mono" />
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs uppercase font-bold text-muted-foreground">Description Body</label>
                                    <div className="flex gap-1 bg-background/50 p-1 rounded-md border border-border">
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('description', 'b')}><Bold className="w-4 h-4" /></Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('description', 'i')}><Italic className="w-4 h-4" /></Button>
                                        <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-primary" onClick={() => applyFormat('description', 'g')}><Type className="w-4 h-4" /></Button>
                                    </div>
                                </div>
                                <Textarea ref={descRef} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} className="font-mono text-sm" />
                            </div>

                            {/* Stats */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-border pb-2">
                                    <h3 className="font-bold text-foreground uppercase text-xs tracking-widest">Key Metrics</h3>
                                    <Button type="button" size="sm" onClick={addStat} variant="outline" className="h-7 text-[10px] uppercase font-bold px-2"><Plus size={12} className="mr-1" /> Add Stat</Button>
                                </div>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {formData.stats.map((stat, idx) => (
                                        <div key={idx} className="flex gap-2 items-end bg-muted/20 p-3 rounded-lg border border-border/50 group">
                                            <div className="flex-1 space-y-1">
                                                <label className="text-[10px] text-muted-foreground uppercase">Value</label>
                                                <Input value={stat.value} onChange={(e) => updateStat(idx, 'value', e.target.value)} placeholder="98%" className="h-8 text-xs" />
                                            </div>
                                            <div className="flex-[2] space-y-1">
                                                <label className="text-[10px] text-muted-foreground uppercase">Label</label>
                                                <Input value={stat.label} onChange={(e) => updateStat(idx, 'label', e.target.value)} placeholder="Retention" className="h-8 text-xs" />
                                            </div>
                                            <Button type="button" size="icon" variant="ghost" onClick={() => removeStat(idx)} className="h-8 w-8 text-red-500 hover:bg-red-500/10"><Trash2 size={14} /></Button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Reasons Cards */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-border pb-2">
                                    <h3 className="font-bold text-foreground uppercase text-xs tracking-widest">Reason Cards (Grid)</h3>
                                    <Button type="button" size="sm" onClick={addReason} variant="outline" className="h-7 text-[10px] uppercase font-bold px-2"><Plus size={12} className="mr-1" /> Add Reason</Button>
                                </div>
                                <div className="grid md:grid-cols-2 gap-6">
                                    {formData.reasons.map((reason, idx) => (
                                        <div key={idx} className="bg-muted/20 p-5 rounded-xl border border-border/50 space-y-4 relative group">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] text-muted-foreground uppercase font-bold">Icon Name</label>
                                                    <div className="flex gap-2">
                                                        <Input value={reason.icon} onChange={(e) => updateReason(idx, 'icon', e.target.value)} placeholder="Users, Rocket, etc" className="h-8 text-xs" />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] text-muted-foreground uppercase font-bold">Card Title</label>
                                                    <Input value={reason.title} onChange={(e) => updateReason(idx, 'title', e.target.value)} placeholder="Expert Team" className="h-8 text-xs" />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] text-muted-foreground uppercase font-bold">Description</label>
                                                <Textarea value={reason.description} onChange={(e) => updateReason(idx, 'description', e.target.value)} rows={2} className="text-xs" />
                                            </div>
                                            <Button type="button" size="icon" variant="ghost" onClick={() => removeReason(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"><Plus className="rotate-45" size={12} /></Button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-8 border-t border-border sticky bottom-0 bg-card/95 pb-4 backdrop-blur-md">
                                <Button type="button" onClick={handleCloseModal} variant="outline">Cancel</Button>
                                <Button type="submit" disabled={saving} className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold px-8">
                                    {saving ? "Saving..." : "Save Content"}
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
                title="Delete Why Flysol Version"
                description="Are you sure you want to delete this version? This action cannot be undone."
                isDeleting={isDeleting}
            />
        </>
    )
}
