"use client"

import { Sidebar } from "@/components/admin/sidebar"
import { TopBar } from "@/components/admin/top-bar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { IconSelector, iconOptions } from "@/components/ui/icon-selector"
import { useState, useEffect } from "react"
import { Plus, Trash2, Edit, Eye, EyeOff, GripVertical, Save } from "lucide-react"
import { DeleteConfirmationModal } from "@/components/admin/delete-confirmation-modal"
import { SEOTab, type SEOData } from "@/components/admin/seo-tab"
import { SEOChecker } from "@/components/admin/seo-checker"
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const API_BASE_URL = "/backend-api"

interface Service {
    id: number
    icon_id: string
    short_title: string
    title: string
    description: string
    status: string
    display_order?: number
    seo_title?: string
    meta_description?: string
    focus_keywords?: string
    slug?: string
    canonical_url?: string
    no_index?: boolean | number
    og_image?: string
}

// Sortable Row Component
function SortableRow({ service, getIconComponent, handleToggleStatus, handleOpenModal, handleDelete }: {
    service: Service,
    getIconComponent: (iconId: string) => React.ReactNode,
    handleToggleStatus: (service: Service) => void,
    handleOpenModal: (service: Service) => void,
    handleDelete: (id: number) => void
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: service.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        position: isDragging ? 'relative' as const : undefined,
    };

    return (
        <tr
            ref={setNodeRef}
            style={style}
            className={`border-b border-border transition-colors ${isDragging ? 'bg-steel/60 shadow-lg' : 'hover:bg-white/5'}`}
        >
            <td className="p-4 w-12 cursor-grab active:cursor-grabbing touch-none" {...attributes} {...listeners}>
                <GripVertical className="text-muted-foreground w-5 h-5" />
            </td>
            <td className="p-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    {getIconComponent(service.icon_id)}
                </div>
            </td>
            <td className="p-4">
                <div>
                    <div className="font-medium text-white">{service.title}</div>
                    {service.short_title && (
                        <div className="text-sm text-muted-foreground">{service.short_title}</div>
                    )}
                </div>
            </td>
            <td className="p-4">
                <button
                    onClick={() => handleToggleStatus(service)}
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${service.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'
                        }`}
                >
                    {service.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                    {service.status === 'active' ? 'Active' : 'Inactive'}
                </button>
            </td>
            <td className="p-4">
                <div className="flex items-center justify-end gap-2">
                    <Button
                        onClick={() => handleOpenModal(service)}
                        variant="outline"
                        size="sm"
                        className="gap-2"
                    >
                        <Edit className="w-4 h-4" />
                        Edit
                    </Button>
                    <Button
                        onClick={() => handleDelete(service.id)}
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
    );
}

export default function ServicesPage() {
    const [activeTab, setActiveTab] = useState<"services" | "seo">("services")

    // Page SEO State
    const [seoData, setSeoData] = useState<SEOData>({
        seo_title: "",
        meta_description: "",
        focus_keywords: "",
        slug: "services",
        canonical_url: "",
        no_index: false
    })

    // Service Item SEO State (for Modal)
    const [itemSeo, setItemSeo] = useState<SEOData>({
        seo_title: "",
        meta_description: "",
        focus_keywords: "",
        slug: "",
        canonical_url: "",
        no_index: false,
        og_image: ""
    })
    const [activeModalTab, setActiveModalTab] = useState<"content" | "seo">("content")

    const [services, setServices] = useState<Service[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingService, setEditingService] = useState<Service | null>(null)
    const [formData, setFormData] = useState({
        icon_id: "Monitor",
        short_title: "",
        title: "",
        description: "",
        status: "active"
    })
    const [saving, setSaving] = useState(false)

    const [message, setMessage] = useState("")

    // Delete State
    const [deleteId, setDeleteId] = useState<number | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        fetchServices()
        fetchPageSeo()
    }, [])

    const fetchPageSeo = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/get-page-seo.php?page=services`)
            const text = await response.text()
            try {
                const data = JSON.parse(text)
                if (data.success) {
                    setSeoData({
                        seo_title: data.seo_title || "",
                        meta_description: data.meta_description || "",
                        focus_keywords: data.focus_keywords || "",
                        slug: data.slug || "services",
                        canonical_url: data.canonical_url || "",
                        no_index: data.no_index == 1
                    })
                }
            } catch (e) {
                console.error("Error parsing SEO JSON:", e, "Response text:", text)
            }
        } catch (error) {
            console.error("Error fetching SEO:", error)
        }
    }

    const fetchServices = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-services.php`)
            const data = await response.json()
            setServices(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Error fetching services:", error)
        } finally {
            setLoading(false)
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
                    page_identifier: "services",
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

    const handleOpenModal = (service?: Service) => {
        setActiveModalTab("content")
        if (service) {
            setEditingService(service)
            setFormData({
                icon_id: service.icon_id,
                short_title: service.short_title || "",
                title: service.title,
                description: service.description,
                status: service.status
            })
            // Populate Item SEO
            setItemSeo({
                seo_title: service.seo_title || "",
                meta_description: service.meta_description || "",
                focus_keywords: service.focus_keywords || "",
                slug: service.slug || "",
                canonical_url: service.canonical_url || "",
                no_index: service.no_index == 1 || service.no_index === true,
                og_image: service.og_image || ""
            })
        } else {
            setEditingService(null)
            setFormData({
                icon_id: "Monitor",
                short_title: "",
                title: "",
                description: "",
                status: "active"
            })
            // Reset Item SEO
            setItemSeo({
                seo_title: "",
                meta_description: "",
                focus_keywords: "",
                slug: "",
                canonical_url: "",
                no_index: false,
                og_image: ""
            })
        }
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingService(null)
        setActiveModalTab("content")
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage("")

        try {
            const payload = {
                ...formData,
                // Include SEO fields
                ...itemSeo,
                no_index: itemSeo.no_index ? 1 : 0
            }

            const url = editingService
                ? `${API_BASE_URL}/update-service.php`
                : `${API_BASE_URL}/create-service.php`

            if (editingService) {
                Object.assign(payload, { id: editingService.id })
            }

            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                setMessage(editingService ? "Service updated successfully" : "Service created successfully")
                handleCloseModal()
                fetchServices()
                setTimeout(() => setMessage(""), 3000)
            } else {
                setMessage("Failed to save service")
            }
        } catch (error) {
            console.error("Error saving service:", error)
            setMessage("Error saving service")
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = (id: number) => {
        setDeleteId(id)
    }

    const confirmDelete = async () => {
        if (!deleteId) return
        setIsDeleting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/delete-service.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: deleteId })
            })

            if (response.ok) {
                setMessage("Service deleted successfully")
                fetchServices()
                setTimeout(() => setMessage(""), 3000)
                setTimeout(() => setMessage(""), 3000)
            }
        } catch (error) {
            console.error("Error deleting service:", error)
            setMessage("Error deleting service")
        } finally {
            setIsDeleting(false)
            setDeleteId(null)
        }
    }

    const handleToggleStatus = async (service: Service) => {
        try {
            const newStatus = service.status === 'active' ? 'inactive' : 'active'
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    table: "services",
                    id: service.id,
                    status: newStatus
                })
            })

            if (response.ok) {
                fetchServices()
            }
        } catch (error) {
            console.error("Error toggling status:", error)
        }
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setServices(items => {
                const oldIndex = items.findIndex(item => item.id === active.id);
                const newIndex = items.findIndex(item => item.id === over?.id);
                const newOrder = arrayMove(items, oldIndex, newIndex);

                // Persist order
                const orderData = newOrder.map((item, index) => ({
                    id: item.id,
                    display_order: index
                }));

                fetch(`${API_BASE_URL}/reorder-services.php`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ order: orderData })
                }).catch(err => console.error("Reorder failed:", err));

                return newOrder;
            });
        }
    }

    const getIconComponent = (iconId: string) => {
        const icon = iconOptions.find(opt => opt.id === iconId)
        const Icon = icon ? icon.icon : GripVertical
        return <Icon className="w-6 h-6 text-primary" />
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Services</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {activeTab === 'services' ? "Manage your service offerings." : "Manage SEO settings for the services page."}
                        </p>
                    </div>

                    <div className="flex bg-steel/20 p-1 rounded-lg border border-border">
                        <button
                            onClick={() => setActiveTab("services")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "services" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            Services List
                        </button>
                        <button
                            onClick={() => setActiveTab("seo")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "seo" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            SEO Settings
                        </button>
                    </div>

                    {activeTab === 'services' && (
                        <Button
                            onClick={() => handleOpenModal()}
                            className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Add New Service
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
                    <div className={`p-4 rounded-lg ${message.includes("success") || message.includes("created") || message.includes("updated") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {activeTab === 'services' ? (
                    /* Services List */
                    <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <table className="w-full text-left">
                                <thead className="bg-steel/40 border-b border-border">
                                    <tr>
                                        <th className="p-4 w-12"></th>
                                        <th className="p-4 text-sm font-semibold text-white">Icon</th>
                                        <th className="p-4 text-sm font-semibold text-white">Service Name</th>
                                        <th className="p-4 text-sm font-semibold text-white">Status</th>
                                        <th className="p-4 text-sm font-semibold text-white text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>

                                    <SortableContext
                                        items={services.map(s => s.id)}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        {services.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                                    No services found. Click "Add New Service" to create one.
                                                </td>
                                            </tr>
                                        ) : (
                                            services.map((service) => (
                                                <SortableRow
                                                    key={service.id}
                                                    service={service}
                                                    getIconComponent={getIconComponent}
                                                    handleToggleStatus={handleToggleStatus}
                                                    handleOpenModal={handleOpenModal}
                                                    handleDelete={handleDelete}
                                                />
                                            ))
                                        )}
                                    </SortableContext>
                                </tbody>
                            </table>
                        </DndContext>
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

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-border flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-foreground">
                                {editingService ? 'Edit Service' : 'Add New Service'}
                            </h2>
                            <button onClick={handleCloseModal} className="text-muted-foreground hover:text-foreground">
                                <Plus className="w-6 h-6 rotate-45" />
                            </button>
                        </div>

                        {/* Modal Tabs */}
                        <div className="flex border-b border-border px-6">
                            <button
                                onClick={() => setActiveModalTab("content")}
                                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeModalTab === "content" ? "border-purple-branding text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                            >
                                Content
                            </button>
                            <button
                                onClick={() => setActiveModalTab("seo")}
                                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeModalTab === "seo" ? "border-purple-branding text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                            >
                                SEO Settings
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            {activeModalTab === "content" ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Icon</label>
                                        <IconSelector
                                            selectedIcon={formData.icon_id}
                                            onSelect={(iconId) => setFormData({ ...formData, icon_id: iconId })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Short Title (Nav)</label>
                                        <Input
                                            value={formData.short_title}
                                            onChange={(e) => setFormData({ ...formData, short_title: e.target.value })}
                                            placeholder="e.g. Web Dev"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Full Title</label>
                                        <Input
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="e.g. Modern Web Development"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Description</label>
                                        <Textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            placeholder="Describe the service..."
                                            rows={4}
                                            required
                                        />
                                    </div>
                                </>
                            ) : (
                                /* Item SEO Tab */
                                <>
                                    <SEOTab
                                        data={itemSeo}
                                        onChange={(field, value) => setItemSeo(prev => ({ ...prev, [field]: value }))}
                                        showSlug={true}
                                        schemaTypes={[
                                            { value: "Service", label: "Service" },
                                            { value: "ProfessionalService", label: "Professional Service" },
                                            { value: "Product", label: "Product" }
                                        ]}
                                    />

                                    <SEOChecker
                                        seoData={itemSeo}
                                        content={formData.description}
                                    />
                                </>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                                <Button type="button" variant="outline" onClick={handleCloseModal}>
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="bg-purple-branding hover:bg-purple-branding/90 text-white"
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : (editingService ? "Update Service" : "Create Service")}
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
                title="Delete Service"
                description="Are you sure you want to delete this service? This action cannot be undone."
                isDeleting={isDeleting}
            />
        </>
    )
}
