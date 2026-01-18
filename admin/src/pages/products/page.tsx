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

interface Product {
    id: number
    icon_id: string
    name: string
    solution: string
    button_text: string
    button_link: string
    price: string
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
function SortableRow({ product, getIconComponent, handleToggleStatus, handleOpenModal, handleDelete }: {
    product: Product,
    getIconComponent: (iconId: string) => React.ReactNode,
    handleToggleStatus: (product: Product) => void,
    handleOpenModal: (product: Product) => void,
    handleDelete: (id: number) => void
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: product.id });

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
                    {getIconComponent(product.icon_id)}
                </div>
            </td>
            <td className="p-4">
                <div>
                    <div className="font-medium text-white">{product.name}</div>
                    {product.price && (
                        <div className="text-sm text-muted-foreground">{product.price}</div>
                    )}
                </div>
            </td>
            <td className="p-4">
                <button
                    onClick={() => handleToggleStatus(product)}
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-colors ${product.status === 'active'
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'
                        }`}
                >
                    {product.status === 'active' ? <Eye size={12} /> : <EyeOff size={12} />}
                    {product.status === 'active' ? 'Active' : 'Inactive'}
                </button>
            </td>
            <td className="p-4">
                <div className="flex items-center justify-end gap-2">
                    <Button
                        onClick={() => handleOpenModal(product)}
                        variant="outline"
                        size="sm"
                        className="gap-2"
                    >
                        <Edit className="w-4 h-4" />
                        Edit
                    </Button>
                    <Button
                        onClick={() => handleDelete(product.id)}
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

export default function ProductsPage() {
    const [activeTab, setActiveTab] = useState<"products" | "seo">("products")

    // Page SEO State
    const [seoData, setSeoData] = useState<SEOData>({
        seo_title: "",
        meta_description: "",
        focus_keywords: "",
        slug: "products",
        canonical_url: "",
        no_index: false
    })

    // Product Item SEO State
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

    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [formData, setFormData] = useState({
        icon_id: "ShoppingBag",
        name: "",
        solution: "",
        button_text: "",
        button_link: "",
        price: "",
        status: "active"
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [message, setMessage] = useState("")
    const [errors, setErrors] = useState<Record<string, string>>({})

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
        fetchProducts()
        fetchPageSeo()
    }, [])

    const fetchPageSeo = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/get-page-seo.php?page=products`)
            const text = await response.text()
            try {
                const data = JSON.parse(text)
                if (data.success) {
                    setSeoData({
                        seo_title: data.seo_title || "",
                        meta_description: data.meta_description || "",
                        focus_keywords: data.focus_keywords || "",
                        slug: data.slug || "products",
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
                    page_identifier: "products",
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
        } finally {
            setIsSubmitting(false)
        }
    }

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-products.php`)
            const data = await response.json()
            setProducts(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error("Error fetching products:", error)
            setProducts([])
        } finally {
            setLoading(false)
        }
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setProducts((oldProducts) => {
                const oldIndex = oldProducts.findIndex((item) => item.id === active.id);
                const newIndex = oldProducts.findIndex((item) => item.id === over.id);
                const newOrder = arrayMove(oldProducts, oldIndex, newIndex);
                updateProductOrder(newOrder);
                return newOrder;
            });
        }
    };

    const updateProductOrder = async (sortedProducts: Product[]) => {
        try {
            const productIds = sortedProducts.map(p => p.id);
            await fetch(`${API_BASE_URL}/reorder-products.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ products: productIds })
            });
        } catch (error) {
            console.error("Failed to update product order:", error);
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {}
        if (activeModalTab === "content") {
            if (!formData.name.trim()) newErrors.name = "Product name is required"
            if (!formData.solution.trim()) newErrors.solution = "Solution description is required"
            if (!formData.button_text.trim()) newErrors.button_text = "Button text is required"
            if (!formData.button_link.trim()) newErrors.button_link = "Button link is required"
        }
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleOpenModal = (product?: Product) => {
        setActiveModalTab("content")
        if (product) {
            setEditingProduct(product)
            setFormData({
                icon_id: product.icon_id || "ShoppingBag",
                name: product.name || "",
                solution: product.solution || "",
                button_text: product.button_text || "",
                button_link: product.button_link || "",
                price: product.price || "",
                status: product.status || "active"
            })
            setItemSeo({
                seo_title: product.seo_title || "",
                meta_description: product.meta_description || "",
                focus_keywords: product.focus_keywords || "",
                slug: product.slug || "",
                canonical_url: product.canonical_url || "",
                no_index: product.no_index == 1,
                og_image: product.og_image || ""
            })
        } else {
            setEditingProduct(null)
            setFormData({
                icon_id: "ShoppingBag",
                name: "",
                solution: "",
                button_text: "",
                button_link: "",
                price: "",
                status: "active"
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
        setErrors({})
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setEditingProduct(null)
        setErrors({})
        setActiveModalTab("content")
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) {
            setMessage("Please fill in all required fields")
            setTimeout(() => setMessage(""), 3000)
            return
        }

        setIsSubmitting(true)
        setMessage("")

        try {
            const endpoint = editingProduct ? "update-product.php" : "create-product.php"
            const payload = {
                ...(editingProduct ? { id: editingProduct.id } : {}),
                ...formData,
                ...itemSeo,
                no_index: itemSeo.no_index ? 1 : 0
            }

            const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                setMessage(`Product ${editingProduct ? 'updated' : 'created'} successfully!`)
                setTimeout(() => setMessage(""), 3000)
                handleCloseModal()
                fetchProducts()
            } else {
                setMessage(`Failed to ${editingProduct ? 'update' : 'create'} product`)
            }
        } catch (error) {
            console.error("Error saving product:", error)
            setMessage("Error saving product")
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleToggleStatus = async (product: Product) => {
        try {
            const newStatus = product.status === 'active' ? 'inactive' : 'active'
            const response = await fetch(`${API_BASE_URL}/toggle-status.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    table: "products",
                    id: product.id,
                    status: newStatus
                })
            })

            if (response.ok) {
                fetchProducts()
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
            const response = await fetch(`${API_BASE_URL}/delete-product.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: deleteId })
            })

            if (response.ok) {
                setMessage("Product deleted successfully!")
                setTimeout(() => setMessage(""), 3000)
                fetchProducts()
            }
        } catch (error) {
            console.error("Error deleting product:", error)
        } finally {
            setIsDeleting(false)
            setDeleteId(null)
        }
    }

    const getIconComponent = (iconId: string) => {
        const iconOption = iconOptions.find(opt => opt.id === iconId)
        if (iconOption) {
            const IconComponent = iconOption.icon
            return <IconComponent size={24} className="text-primary" />
        }
        return null
    }

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Products & Solutions</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            {activeTab === "products" ? "Manage solution-focused product offerings." : "Manage SEO settings for the products page."}
                        </p>
                    </div>

                    <div className="flex bg-steel/20 p-1 rounded-lg border border-border">
                        <button
                            onClick={() => setActiveTab("products")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "products" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            Products List
                        </button>
                        <button
                            onClick={() => setActiveTab("seo")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === "seo" ? "bg-purple-branding text-white shadow-lg" : "text-muted-foreground hover:text-white"}`}
                        >
                            SEO Settings
                        </button>
                    </div>

                    {activeTab === "products" && (
                        <Button
                            onClick={() => handleOpenModal()}
                            className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            Add New Product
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

                {activeTab === "products" ? (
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
                                            <th className="w-12 text-center p-4 text-sm font-semibold text-white"></th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Icon</th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Product Name</th>
                                            <th className="text-left p-4 text-sm font-semibold text-white">Status</th>
                                            <th className="text-right p-4 text-sm font-semibold text-white">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        <SortableContext
                                            items={products.map(p => p.id)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            {products.length === 0 ? (
                                                <tr>
                                                    <td colSpan={5} className="text-center p-8 text-muted-foreground">
                                                        No products found. Click "Add New Product" to create one.
                                                    </td>
                                                </tr>
                                            ) : (
                                                products.map((product) => (
                                                    <SortableRow
                                                        key={product.id}
                                                        product={product}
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
            {/* Create/Edit Modal */}
            {
                isModalOpen && (
                    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="bg-card rounded-xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                            <div className="p-6 border-b border-border flex justify-between items-center">
                                <h2 className="text-2xl font-bold text-foreground">
                                    {editingProduct ? 'Edit Product' : 'Create New Product'}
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
                                            <label className="text-sm font-medium text-foreground">Product Name *</label>
                                            <Input
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="e.g., Flysol Commerce Stack"
                                                className={errors.name ? "border-red-500" : ""}
                                            />
                                            {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-foreground">Solution Description *</label>
                                            <Textarea
                                                value={formData.solution}
                                                onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                                                placeholder="Describe the solution this product provides..."
                                                rows={4}
                                                className={errors.solution ? "border-red-500" : ""}
                                            />
                                            {errors.solution && <p className="text-xs text-red-500">{errors.solution}</p>}
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-foreground">Button Text *</label>
                                                <Input
                                                    value={formData.button_text}
                                                    onChange={(e) => setFormData({ ...formData, button_text: e.target.value })}
                                                    placeholder="e.g., Request Demo"
                                                    className={errors.button_text ? "border-red-500" : ""}
                                                />
                                                {errors.button_text && <p className="text-xs text-red-500">{errors.button_text}</p>}
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-medium text-foreground">Button Link *</label>
                                                <Input
                                                    value={formData.button_link}
                                                    onChange={(e) => setFormData({ ...formData, button_link: e.target.value })}
                                                    placeholder="e.g., /contact or #demo"
                                                    className={errors.button_link ? "border-red-500" : ""}
                                                />
                                                {errors.button_link && <p className="text-xs text-red-500">{errors.button_link}</p>}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-foreground">Price (Optional)</label>
                                            <Input
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                placeholder="e.g., Contact for Pricing"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-foreground">Status</label>
                                            <select
                                                value={formData.status}
                                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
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
                                            content={formData.solution}
                                            images={itemSeo.og_image ? [{ url: itemSeo.og_image, alt: formData.name }] : []}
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
                                        {isSubmitting ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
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
                title="Delete Product"
                description="Are you sure you want to delete this product? This action cannot be undone."
                isDeleting={isDeleting}
            />
        </>
    )
}
