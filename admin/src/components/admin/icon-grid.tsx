"use client";

import { Trash2, Copy, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteIcon } from "@/lib/api";
import { toast } from "sonner";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { iconOptions } from "@/components/ui/icon-selector";

interface IconGridProps {
    icons: any[];
}

export function IconGrid({ icons }: IconGridProps) {
    const [copyingId, setCopyingId] = useState<number | null>(null);
    const [previewIcon, setPreviewIcon] = useState<any | null>(null);

    const getIconComponent = (iconName: string) => {
        const option = iconOptions.find(opt => opt.id === iconName);
        if (option) {
            const Icon = option.icon;
            return <Icon className="w-full h-full" />;
        }
        return null;
    };

    const handleDelete = async (id: number, url: string) => {
        if (!confirm("Are you sure you want to delete this icon?")) return;

        try {
            const result = await deleteIcon(id, url);
            if (result.success) {
                toast.success(result.message);
            } else {
                toast.error(result.message);
            }
        } catch (error) {
            toast.error("Failed to delete icon");
        }
    };

    const copyToClipboard = (url: string, id: number) => {
        navigator.clipboard.writeText(url);
        setCopyingId(id);
        toast.success("Path copied to clipboard");
        setTimeout(() => setCopyingId(null), 2000);
    };

    if (icons.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-white/5 rounded-3xl bg-white/[0.02]">
                <p className="text-muted-foreground italic">No icons uploaded yet. Start by uploading your first SVG icon.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {icons.map((icon) => (
                <div
                    key={icon.id}
                    className="group bg-steel/20 border border-white/5 rounded-2xl p-4 flex flex-col items-center gap-4 hover:border-purple-branding/30 hover:bg-steel/30 transition-all relative"
                >
                    <div className="w-12 h-12 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                        {getIconComponent(icon.icon_name) || (
                            <img
                                src={icon.url}
                                alt={icon.icon_name}
                                className="w-full h-full object-contain filter invert brightness-200"
                            />
                        )}
                    </div>

                    <div className="text-center w-full">
                        <p className="text-xs font-bold text-white truncate px-2" title={icon.icon_name}>
                            {icon.icon_name}
                        </p>
                    </div>

                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center gap-2">
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setPreviewIcon(icon)}
                            className="h-8 w-8 text-white hover:bg-white/20"
                            title="Preview"
                        >
                            <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => copyToClipboard(icon.url, icon.id)}
                            className="h-8 w-8 text-white hover:bg-white/20"
                            title="Copy Path"
                        >
                            {copyingId === icon.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </Button>
                        <Button
                            size="icon"
                            variant="destructive"
                            onClick={() => handleDelete(icon.id, icon.url)}
                            className="h-8 w-8"
                            title="Delete"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            ))}

            <Modal
                isOpen={!!previewIcon}
                onClose={() => setPreviewIcon(null)}
                title={`Icon Preview: ${previewIcon?.icon_name}`}
            >
                <div className="p-12 flex flex-col items-center justify-center gap-8">
                    <div className="w-32 h-32 text-primary">
                        {previewIcon && (getIconComponent(previewIcon.icon_name) || (
                            <img
                                src={previewIcon.url}
                                alt={previewIcon.icon_name}
                                className="w-full h-full object-contain filter invert brightness-200"
                            />
                        ))}
                    </div>
                    <div className="text-center space-y-2">
                        <p className="text-xl font-bold text-white">{previewIcon?.icon_name}</p>
                        <p className="text-sm text-muted-foreground font-mono bg-white/5 px-3 py-1 rounded">
                            {previewIcon?.url}
                        </p>
                    </div>
                    <Button
                        onClick={() => copyToClipboard(previewIcon.url, previewIcon.id)}
                        className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2"
                    >
                        <Copy className="w-4 h-4" />
                        Copy Path
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
