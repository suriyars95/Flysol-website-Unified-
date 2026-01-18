"use client"

import { Sidebar } from "@/components/admin/sidebar"
import { TopBar } from "@/components/admin/top-bar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { IconSelector, iconOptions } from "@/components/ui/icon-selector"
import { useState, useEffect } from "react"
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
import { GripVertical, Plus, Trash2, Edit, Eye, EyeOff, Star, Video, Save, Bold, Italic, Type } from "lucide-react"
import { MediaSelector } from "@/components/admin/media-selector"
import { DeleteConfirmationModal } from "@/components/admin/delete-confirmation-modal"
import { useRef } from "react"

const API_BASE_URL = "/backend-api"

interface BlogPost {
    id: number
    title: string
    content: string
    image: string
    icon_id: string
    is_highlight: number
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
function SortableRow({ post, handleToggleStatus, handleOpenModal, handleDelete, getIconComponent }: {
    post: BlogPost,
    handleToggleStatus: (post: BlogPost) => void,
    handleOpenModal: (post: BlogPost) => void,
    handleDelete: (id: number) => void,
    getIconComponent: (iconId: string) => React.ReactNode
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: post.id });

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
            onClick={() => handleOpenModal(post)}
            className={`border-b border-white/5 transition-colors group cursor-pointer ${isDragging ? 'bg-steel/60 shadow-lg' : 'hover:bg-white/5'}`}
        >
            <td
                className="p-4 w-12 cursor-grab active:cursor-grabbing touch-none"
                {...attributes}
                {...listeners}
                onClick={(e) => e.stopPropagation()}
            >
                <GripVertical className="text-muted-foreground w-5 h-5" />
            </td>
            <td className="p-4">
                <div className="flex items-center gap-3">
                    {post.image ? (
                        <div className="w-10 h-10 rounded border border-white/10 overflow-hidden bg-white/5">
                            {post.image.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i) ? (
                                <div className="w-full h-full flex items-center justify-center bg-purple-branding/20">
                                    <Video className="w-4 h-4 text-purple-branding" />
                                </div>
                            ) : (
                                <img
                                    src={post.image}
                                    alt=""
                                    className="w-full h-full object-cover"
                                />
                            )}
                        </div>
                    ) : (
                        <div className="w-10 h-10 rounded border border-white/10 flex items-center justify-center bg-white/5">
                            {getIconComponent(post.icon_id)}
                        </div>
                    )}
                </div>
            </td>
            <td className="p-4">
                <div className="font-medium text-white">{post.title}</div>
            </td>
            <td className="p-4">
                {post.is_highlight === 1 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        <Star size={12} fill="currentColor" />
                        Home
                    </span>
                )}
            </td>
            <td className="p-4">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleToggleStatus(post);
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${post.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'
                        }`}
                >
                    {post.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                    {post.status === 'active' ? 'Active' : 'Inactive'}
                </button>
            </td>
            <td className="p-4">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleOpenModal(post);
                        }}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-white"
                    >
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(post.id);
                        }}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-500"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </td>
        </tr>
    );
}

export default function BlogPage() {
    const [activeTab, setActiveTab] = useState<"blog" | "seo">("blog")
    const contentRef = useRef<HTMLTextAreaElement>(null)

    // Page SEO State
    const [seoData, setSeoData] = useState<SEOData>({
        seo_title: "",
        meta_description: "",
        focus_keywords: "",
        slug: "blog",
        canonical_url: "",
        no_index: false
    })

    // Blog Item SEO State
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

    const [posts, setPosts] = useState<BlogPost[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingPost, setEditingPost] = useState<BlogPost | null>(null)
    const [formData, setFormData] = useState({
        icon_id: "Code",
        title: "",
        content: "",
        image: "",
        is_highlight: 0,
        status: "active",
        type: "blog"
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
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

    const applyFormat = (tag: 'b' | 'i' | 'g') => {
        const textarea = contentRef.current
        if (!textarea) return

        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const text = textarea.value
        const selectedText = text.substring(start, end)

        if (start === end) return // No selection

        const openTag = `[${tag}]`
        const closeTag = `[/${tag}]`
        const newText = text.substring(0, start) + openTag + selectedText + closeTag + text.substring(end)

        setFormData(prev => ({ ...prev, content: newText }))

        // Return focus and selection
        setTimeout(() => {
            textarea.focus()
            textarea.setSelectionRange(start, end + openTag.length + closeTag.length)
        }, 0)
    }

    useEffect(() => {
        fetchPosts()
        fetchPageSeo()
    }, [])

    const fetchPageSeo = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/get-page-seo.php?page=blog`)
            const text = await response.text()
            try {
                const data = JSON.parse(text)
                if (data.success) {
                    setSeoData({
                        seo_title: data.seo_title || "",
                        meta_description: data.meta_description || "",
                        focus_keywords: data.focus_keywords || "",
                        slug: data.slug || "blog",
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

    const handleSavePageSeo = async () => {
        setIsSubmitting(true)
        setMessage("")
        try {
            const response = await fetch(`${API_BASE_URL}/update-page-seo.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    page_identifier: "blog",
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
            setIsSubmitting(false)
        }
    }

    const fetchPosts = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-blogs.php?all=1`)
            const data = await response.json()
            setPosts(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Error fetching posts:", error)
            setPosts([])
        } finally {
            setLoading(false)
        }
    }

    const getHighlightCount = () => {
        return posts.filter(p => p.is_highlight === 1 && p.status === 'active').length
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setPosts((oldPosts) => {
                const oldIndex = oldPosts.findIndex((item) => item.id === active.id);
                const newIndex = oldPosts.findIndex((item) => item.id === over.id);
                const newOrder = arrayMove(oldPosts, oldIndex, newIndex);
                updatePostOrder(newOrder);
                return newOrder;
            });
        }
    };

    const updatePostOrder = async (sortedPosts: BlogPost[]) => {
        try {
            const postIds = sortedPosts.map(p => p.id);
            await fetch(`${API_BASE_URL}/reorder-blogs.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ blogs: postIds })
            });
        } catch (error) {
            console.error("Failed to update blog order:", error);
        }
    };

    const handleOpenModal = (post?: BlogPost) => {
        setActiveModalTab("content")
        if (post) {
            setEditingPost(post)
            setFormData({
                icon_id: post.icon_id || "Code",
                title: post.title || "",
                content: post.content || "",
                image: post.image || "",
                is_highlight: post.is_highlight || 0,
                status: post.status || "active",
                type: "blog"
            })
            setItemSeo({
                seo_title: post.seo_title || "",
                meta_description: post.meta_description || "",
                focus_keywords: post.focus_keywords || "",
                slug: post.slug || "",
                canonical_url: post.canonical_url || "",
                no_index: post.no_index == 1,
                og_image: post.og_image || ""
            })
        } else {
            setEditingPost(null)
            setFormData({
                icon_id: "Code",
                title: "",
                content: "",
                image: "",
                is_highlight: 0,
                status: "active",
                type: "blog"
            })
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
        setEditingPost(null)
        setActiveModalTab("content")
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Check highlight limit
        if (formData.is_highlight === 1 && formData.status === 'active') {
            const currentHighlights = getHighlightCount()
            const isEditingHighlight = editingPost && editingPost.is_highlight === 1

            if (!isEditingHighlight && currentHighlights >= 3) {
                setMessage("Maximum 3 home highlights allowed. Please deactivate an existing highlight first.")
                setTimeout(() => setMessage(""), 4000)
                return
            }
        }

        setIsSubmitting(true)
        setMessage("")

        try {
            const data = new FormData()
            // Content Fields
            data.append('title', formData.title)
            data.append('type', formData.type)
            data.append('content', formData.content)
            data.append('icon_id', formData.icon_id)
            data.append('is_highlight', formData.is_highlight.toString())
            data.append('status', formData.status)

            // SEO Fields
            if (itemSeo.seo_title) data.append('seo_title', itemSeo.seo_title)
            if (itemSeo.meta_description) data.append('meta_description', itemSeo.meta_description)
            if (itemSeo.focus_keywords) data.append('focus_keywords', itemSeo.focus_keywords)
            if (itemSeo.slug) data.append('slug', itemSeo.slug)
            if (itemSeo.canonical_url) data.append('canonical_url', itemSeo.canonical_url)
            data.append('no_index', itemSeo.no_index ? '1' : '0')

            if (formData.image.startsWith('http')) {
                data.append('image_url', formData.image)
            } else if (formData.image) {
                data.append('image', formData.image)
            }

            if (editingPost) {
                data.append('id', editingPost.id.toString())
                if (editingPost.image && !formData.image.startsWith('http')) {
                    data.append('existing_image', editingPost.image)
                }
            }

            const endpoint = editingPost ? "update-card.php" : "create-card.php"
            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: "POST",
                body: data
            })

            if (response.ok) {
                setMessage(`Blog post ${editingPost ? 'updated' : 'created'} successfully!`)
                setTimeout(() => setMessage(""), 3000)
                handleCloseModal()
                fetchPosts()
            } else {
                setMessage(`Failed to ${editingPost ? 'update' : 'create'} post`)
            }
        } catch (error) {
            console.error("Error saving post:", error)
            setMessage("Error saving post")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleToggleStatus = async (post: BlogPost) => {
        try {
            const newStatus = post.status === 'active' ? 'inactive' : 'active'
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    table: "cards",
                    id: post.id,
                    status: newStatus
                })
            })

            if (response.ok) {
                fetchPosts()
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
            const response = await fetch(`${API_BASE_URL}/delete-item.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ table: "cards", id: deleteId })
            })

            if (response.ok) {
                setMessage("Post deleted successfully!")
                setTimeout(() => setMessage(""), 3000)
                fetchPosts()
            }
        } catch (error) {
            console.error("Error deleting post:", error)
        } finally {
            setIsDeleting(false)
            setDeleteId(null)
        }
    }

    const getIconComponent = (iconId: string) => {
        const iconOption = iconOptions.find(opt => opt.id === iconId)
        if (iconOption) {
            const IconComponent = iconOption.icon
            return <IconComponent size={20} className="text-primary" />
        }
        return null
    }

    const highlightCount = getHighlightCount()

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Blog Management</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {activeTab === "blog" ? `Write articles and manage home highlights (${highlightCount}/3 active).` : "Manage SEO settings for the blog page."}
                        </p>
                    </div>

                    <div className="flex bg-steel/20 p-1 rounded-lg border border-border">
                        <button
                            onClick={() => setActiveTab("blog")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "blog" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            Blog Posts
                        </button>
                        <button
                            onClick={() => setActiveTab("seo")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "seo" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            SEO Settings
                        </button>
                    </div>

                    {activeTab === "blog" && (
                        <Button
                            onClick={() => handleOpenModal()}
                            className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Add New Post
                        </Button>
                    )}
                    {activeTab === "seo" && (
                        <Button
                            onClick={handleSavePageSeo}
                            disabled={isSubmitting}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
                        >
                            <Save className="w-4 h-4" />
                            {isSubmitting ? "Saving..." : "Save Changes"}
                        </Button>
                    )}
                </div>

                {message && (
                    <div className={`p-4 rounded-lg ${message.includes("success") || message.includes("deleted") || message.includes("updated") ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500" : "bg-red-500/10 border border-red-500/20 text-red-500"}`}>
                        {message}
                    </div>
                )}

                {activeTab === "blog" ? (
                    loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="w-12 h-12 border-4 border-purple-branding border-t-transparent animate-spin rounded-full" />
                        </div>
                    ) : (
                        <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                            <DndContext
                                sensors={sensors}
                                collisionDetection={closestCenter}
                                onDragEnd={handleDragEnd}
                            >
                                <table className="w-full">
                                    <thead className="bg-steel/40 border-b border-border">
                                        <tr>
                                            <th className="w-12"></th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Preview</th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Title</th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Highlight</th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Status</th>
                                            <th className="text-right p-4 text-sm font-semibold text-white">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        <SortableContext
                                            items={posts.map(p => p.id)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            {posts.length === 0 ? (
                                                <tr>
                                                    <td colSpan={6} className="text-center p-8 text-muted-foreground">
                                                        No blog posts found. Click "Add New Post" to create one.
                                                    </td>
                                                </tr>
                                            ) : (
                                                posts.map((post) => (
                                                    <SortableRow
                                                        key={post.id}
                                                        post={post}
                                                        handleToggleStatus={handleToggleStatus}
                                                        handleOpenModal={handleOpenModal}
                                                        handleDelete={handleDelete}
                                                        getIconComponent={getIconComponent}
                                                    />
                                                ))
                                            )}
                                        </SortableContext>
                                    </tbody>
                                </table>
                            </DndContext>
                        </div>
                    )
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
                        <div className="p-6 border-b border-border flex justify-between items-center bg-card/95 sticky top-0 z-10 backdrop-blur-md">
                            <h2 className="text-2xl font-bold text-foreground">
                                {editingPost ? 'Edit Blog Post' : 'Create New Blog Post'}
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
                                    <IconSelector
                                        selectedIcon={formData.icon_id}
                                        onSelect={(iconId) => setFormData({ ...formData, icon_id: iconId })}
                                    />

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Post Title *</label>
                                        <Input
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="e.g., 10 Tips for Better Code"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-medium text-foreground">Content *</label>
                                            <div className="flex gap-1 bg-background/50 p-1 rounded-md border border-border">
                                                <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('b')} title="Bold [b]">
                                                    <Bold className="w-4 h-4" />
                                                </Button>
                                                <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => applyFormat('i')} title="Italic [i]">
                                                    <Italic className="w-4 h-4" />
                                                </Button>
                                                <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-primary" onClick={() => applyFormat('g')} title="Gradient Highlight [g]">
                                                    <Type className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                        <Textarea
                                            ref={contentRef}
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                            placeholder="Write your blog content here... Use formatting tools for styled text."
                                            rows={6}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-4">
                                        <MediaSelector
                                            value={formData.image}
                                            onChange={(url) => setFormData({ ...formData, image: url })}
                                            label="Post Media (Image or Video)"
                                        />
                                        <p className="text-[10px] text-muted-foreground italic">If no media is selected, the chosen icon will be used instead.</p>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.is_highlight === 1}
                                                onChange={(e) => setFormData({ ...formData, is_highlight: e.target.checked ? 1 : 0 })}
                                                className="w-5 h-5 rounded border-input bg-background text-primary focus:ring-2 focus:ring-primary"
                                            />
                                            <div>
                                                <span className="text-sm font-medium text-foreground">Show as Home Highlight</span>
                                                <p className="text-xs text-muted-foreground">Display this post on the homepage ({highlightCount}/3 active)</p>
                                            </div>
                                        </label>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-foreground">Status</label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            <option value="active">Active (Published)</option>
                                            <option value="inactive">Inactive (Draft)</option>
                                        </select>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <SEOTab
                                        data={itemSeo}
                                        onChange={(field, value) => setItemSeo(prev => ({ ...prev, [field]: value }))}
                                        showSlug={true}
                                    />

                                    <SEOChecker
                                        seoData={itemSeo}
                                        content={formData.content}
                                        images={formData.image ? [{ url: formData.image, alt: formData.title }] : []}
                                    />
                                </>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-border">
                                <Button
                                    type="button"
                                    onClick={handleCloseModal}
                                    variant="outline"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold"
                                >
                                    {isSubmitting ? "Saving..." : editingPost ? "Update Post" : "Create Post"}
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
                title="Delete Blog Post"
                description="Are you sure you want to delete this post? This action cannot be undone."
                isDeleting={isDeleting}
            />
        </>
    )
}
