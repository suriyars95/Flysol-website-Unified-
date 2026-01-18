"use client"


import { Button } from "@/components/ui/button"
import { Plus, Trash2, Edit, GripVertical, Image as ImageIcon, Video, Save } from "lucide-react"
import { MediaSelector } from "@/components/admin/media-selector"
import { useState, useEffect } from "react"
import { Modal } from "@/components/ui/modal"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DeleteConfirmationModal } from "@/components/admin/delete-confirmation-modal"
import { SEOTab, type SEOData } from "@/components/admin/seo-tab"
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

interface CaseStudy {
    id: number
    title: string
    description?: string
    content?: string
    image?: string
    status: string
    display_order?: number
    created_at: string
    seo_title?: string
    meta_description?: string
    focus_keywords?: string
    slug?: string
    canonical_url?: string
    no_index?: boolean | number
    og_image?: string
}

// Sortable Row Component
function SortableRow({ study, handleToggleStatus, handleOpenModal, handleDelete }: {
    study: CaseStudy,
    handleToggleStatus: (study: CaseStudy) => void,
    handleOpenModal: (study: CaseStudy) => void,
    handleDelete: (id: number) => void
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: study.id });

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
            className={`border-b border-white/5 transition-colors group ${isDragging ? 'bg-steel/60 shadow-lg' : 'hover:bg-white/5'}`}
        >
            <td className="p-4 w-12 cursor-grab active:cursor-grabbing touch-none" {...attributes} {...listeners}>
                <GripVertical className="text-muted-foreground w-5 h-5" />
            </td>
            <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                    {study.image ? (
                        <div className="w-10 h-10 rounded border border-white/10 overflow-hidden bg-white/5">
                            {study.image.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i) ? (
                                <div className="w-full h-full flex items-center justify-center bg-purple-branding/20">
                                    <Video className="w-4 h-4 text-purple-branding" />
                                </div>
                            ) : (
                                <img
                                    src={study.image.startsWith('http') ? study.image : `http://localhost/flysol-backend/public${study.image}`}
                                    alt=""
                                    className="w-full h-full object-cover"
                                />
                            )}
                        </div>
                    ) : (
                        <div className="w-10 h-10 rounded border border-white/10 flex items-center justify-center bg-white/5">
                            <ImageIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                    )}
                    <span className="font-medium text-white">{study.title}</span>
                </div>
            </td>
            <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${study.status === 'active'
                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                    }`}>
                    {study.status || 'Draft'}
                </span>
            </td>
            <td className="px-6 py-4 text-sm text-muted-foreground">
                {new Date(study.created_at).toLocaleDateString()}
            </td>
            <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white" onClick={() => handleOpenModal(study)}>
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-cyber-blue"
                        onClick={() => handleToggleStatus(study)}
                        title="Toggle Status"
                    >
                        <Plus className="w-4 h-4 rotate-45" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-500"
                        onClick={() => handleDelete(study.id)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </td>
        </tr>
    );
}

export default function CaseStudiesPage() {
    const [studies, setStudies] = useState<CaseStudy[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingStudy, setEditingStudy] = useState<CaseStudy | null>(null)
    const [formData, setFormData] = useState({ title: "", description: "", content: "", image: "", status: "active" })
    const [isSubmitting, setIsSubmitting] = useState(false)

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

    const fetchStudies = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-case-studies.php`)
            const data = await response.json()
            setStudies(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("CaseStudiesPage: Error fetching case studies:", error)
            setStudies([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStudies()
    }, [])

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setStudies((oldStudies) => {
                const oldIndex = oldStudies.findIndex((item) => item.id === active.id);
                const newIndex = oldStudies.findIndex((item) => item.id === over.id);
                const newOrder = arrayMove(oldStudies, oldIndex, newIndex);

                // Call API to update order
                updateStudyOrder(newOrder);

                return newOrder;
            });
        }
    };

    const updateStudyOrder = async (sortedStudies: CaseStudy[]) => {
        try {
            const studyIds = sortedStudies.map(s => s.id);
            await fetch(`${API_BASE_URL}/reorder-case-studies.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ case_studies: studyIds })
            });
        } catch (error) {
            console.error("Failed to update case study order:", error);
        }
    };

    const handleOpenModal = (study?: CaseStudy) => {
        if (study) {
            setEditingStudy(study)
            setFormData({
                title: study.title || "",
                description: study.description || "",
                content: study.content || "",
                image: study.image || "",
                status: study.status || "active"
            })
        } else {
            setEditingStudy(null)
            setFormData({ title: "", description: "", content: "", image: "", status: "active" })
        }
        setIsModalOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const data = new FormData()
            data.append('title', formData.title)
            data.append('description', formData.description)
            data.append('content', formData.content)
            data.append('status', formData.status)

            if (formData.image) {
                data.append('image', formData.image)
            }

            if (editingStudy) {
                data.append('id', editingStudy.id.toString())
                if (editingStudy.image && !formData.image.startsWith('http')) {
                    data.append('existing_image', editingStudy.image)
                }
            }

            const endpoint = editingStudy ? "update-case-study.php" : "create-case-study.php"
            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: "POST",
                body: data // Don't set Content-Type header, browser will do it with boundary
            })

            if (response.ok) {
                setIsModalOpen(false)
                fetchStudies()
            }
        } catch (error) {
            console.error("Error saving case study:", error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleToggleStatus = async (study: CaseStudy) => {
        const newStatus = study.status === 'active' ? 'inactive' : 'active'
        try {
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ table: 'case_studies', id: study.id, status: newStatus })
            })
            if (response.ok) {
                fetchStudies()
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
            const response = await fetch(`${API_BASE_URL}/delete-case-study.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: deleteId })
            })
            if (response.ok) {
                fetchStudies()
            }
        } catch (error) {
            console.error("Error deleting item:", error)
        } finally {
            setIsDeleting(false)
            setDeleteId(null)
        }
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Case Studies</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Showcase your successful projects and client transformations.
                        </p>
                    </div>
                    <Button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Add New Case Study
                    </Button>
                </div>

                <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 border-b border-white/10">
                                    <th className="w-12"></th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Project</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Status</th>
                                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Date Created</th>
                                    <th className="px-6 py-4 text-right"></th>
                                </tr>
                            </thead>
                            <tbody>
                                <SortableContext
                                    items={studies.map(s => s.id)}
                                    strategy={verticalListSortingStrategy}
                                >
                                    {loading ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                                <div className="flex items-center justify-center gap-2">
                                                    <div className="w-4 h-4 border-2 border-purple-branding border-t-transparent animate-spin rounded-full" />
                                                    Loading case studies...
                                                </div>
                                            </td>
                                        </tr>
                                    ) : studies.length > 0 ? (
                                        studies.map((study) => (
                                            <SortableRow
                                                key={study.id}
                                                study={study}
                                                handleToggleStatus={handleToggleStatus}
                                                handleOpenModal={handleOpenModal}
                                                handleDelete={handleDelete}
                                            />
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                                No case studies found. Click "Add New Case Study" to add a success story.
                                            </td>
                                        </tr>
                                    )}
                                </SortableContext>
                            </tbody>
                        </table>
                    </DndContext>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingStudy ? "Edit Case Study" : "Add New Case Study"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Project Title</label>
                        <Input
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Enter project name"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Short Description</label>
                        <Input
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="e.g., Web Application Development"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Project Details (Case Study Content)</label>
                        <Textarea
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            placeholder="Describe the project results and client impact"
                            rows={5}
                            required
                        />
                    </div>
                    <div className="space-y-4">
                        <MediaSelector
                            value={formData.image}
                            onChange={(url) => setFormData({ ...formData, image: url })}
                            label="Project Media (Image or Video)"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 text-white"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="text-white">
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting} className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold">
                            {isSubmitting ? "Saving..." : editingStudy ? "Update Case Study" : "Create Case Study"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <DeleteConfirmationModal
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="Delete Case Study"
                description="Are you sure you want to delete this case study? This action cannot be undone."
                isDeleting={isDeleting}
            />
        </>
    )
}
