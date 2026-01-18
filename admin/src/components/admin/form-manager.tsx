"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createService, createProduct, createCard } from "@/lib/api";
import { toast } from "sonner";

export function FormManager() {
    const [openForm, setOpenForm] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, type: string) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        let result;
        if (type === "service") result = await createService(formData);
        else if (type === "product") result = await createProduct(formData);
        else if (type === "card") result = await createCard(formData);

        setLoading(false);
        if (result?.success) {
            toast.success(result.message);
            setOpenForm(null);
        } else {
            toast.error(result?.message || "Something went wrong");
        }
    };

    const renderForm = () => {
        if (!openForm) return null;

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
                <div className="bg-steel/90 border border-white/10 p-6 rounded-xl w-full max-w-md shadow-2xl relative animate-in zoom-in-95 duration-300">
                    <button
                        onClick={() => setOpenForm(null)}
                        className="absolute top-4 right-4 text-muted-foreground hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <h2 className="text-xl font-bold mb-6 text-white capitalize">Add New {openForm}</h2>

                    <form onSubmit={(e) => handleSubmit(e, openForm!)} className="space-y-4">
                        {openForm === "service" && (
                            <>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Service Title</label>
                                    <input name="title" required className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Description</label>
                                    <textarea name="description" rows={3} className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Icon (Lucide name)</label>
                                    <input name="icon" placeholder="LayoutDashboard" className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                            </>
                        )}

                        {openForm === "product" && (
                            <>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Product Name</label>
                                    <input name="name" required className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Description</label>
                                    <textarea name="description" rows={3} className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Price</label>
                                    <input name="price" type="number" step="0.01" className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Image URL</label>
                                    <input name="image" className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                            </>
                        )}

                        {openForm === "card" && (
                            <>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Card Title</label>
                                    <input name="title" required className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Content</label>
                                    <textarea name="content" rows={3} className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-muted-foreground uppercase">Type</label>
                                    <input name="type" placeholder="info/alert/callout" className="w-full bg-white/5 border border-white/10 rounded-md p-2 text-white outline-none focus:border-purple-branding transition-colors" />
                                </div>
                            </>
                        )}

                        <div className="pt-4 flex gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpenForm(null)}
                                className="flex-1 bg-white/5 border-white/10 text-white font-bold"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-purple-branding hover:bg-purple-branding/90 text-white font-bold"
                            >
                                {loading ? "Saving..." : "Save Record"}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div
                    onClick={() => setOpenForm("service")}
                    className="p-4 bg-white/[0.03] border border-white/10 rounded-xl flex items-center gap-4 group cursor-pointer hover:bg-white/[0.08] transition-all"
                >
                    <div className="p-2 rounded bg-cyber-blue/10 text-cyber-blue group-hover:scale-110 transition-transform">
                        <Plus className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white">New Service</p>
                        <p className="text-[10px] text-muted-foreground text-center">Add capability</p>
                    </div>
                </div>

                <div
                    onClick={() => setOpenForm("product")}
                    className="p-4 bg-white/[0.03] border border-white/10 rounded-xl flex items-center gap-4 group cursor-pointer hover:bg-white/[0.08] transition-all"
                >
                    <div className="p-2 rounded bg-purple-branding/10 text-purple-branding group-hover:scale-110 transition-transform">
                        <Plus className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white">New Product</p>
                        <p className="text-[10px] text-muted-foreground text-center">Add inventory</p>
                    </div>
                </div>

                <div
                    onClick={() => setOpenForm("card")}
                    className="p-4 bg-white/[0.03] border border-white/10 rounded-xl flex items-center gap-4 group cursor-pointer hover:bg-white/[0.08] transition-all"
                >
                    <div className="p-2 rounded bg-phlox-action/10 text-phlox-action group-hover:scale-110 transition-transform">
                        <Plus className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-white">New Card</p>
                        <p className="text-[10px] text-muted-foreground text-center">Add content block</p>
                    </div>
                </div>
            </div>
            {renderForm()}
        </>
    );
}
