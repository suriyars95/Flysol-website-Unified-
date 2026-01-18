"use client";

import { useState } from "react";
import { Plus, X, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadIcon } from "@/lib/api";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";

export function IconUploader() {
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);

        try {
            const result = await uploadIcon(formData);
            if (result.success) {
                toast.success(result.message);
                setIsOpen(false);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("Failed to upload icon");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
                className="bg-purple-branding hover:bg-purple-branding/90 text-white gap-2 shadow-[0_4px_20px_rgba(128,0,255,0.3)]"
            >
                <Plus className="w-4 h-4" />
                Upload Icon
            </Button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Upload New Icon">
                <form onSubmit={handleSubmit} className="space-y-4 p-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Icon Name</label>
                        <input
                            name="icon_name"
                            required
                            placeholder="e.g. cloud-upload"
                            className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white outline-none focus:border-purple-branding transition-all"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-white">SVG File</label>
                        <div className="relative group">
                            <input
                                type="file"
                                name="icon"
                                required
                                accept=".svg"
                                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                            />
                            <div className="border-2 border-dashed border-white/10 rounded-xl p-8 flex flex-col items-center gap-2 group-hover:border-purple-branding/50 transition-all bg-white/5">
                                <Upload className="w-8 h-8 text-muted-foreground group-hover:text-purple-branding transition-colors" />
                                <p className="text-sm text-muted-foreground">Click or drag SVG here</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsOpen(false)}
                            className="flex-1 bg-white/5 border-white/10 text-white"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-purple-branding hover:bg-purple-branding/90 text-white"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload Icon"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
