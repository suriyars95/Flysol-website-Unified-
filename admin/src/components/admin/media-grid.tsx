"use client"

import { useState } from "react"

import { Copy, Trash2, ExternalLink, Eye, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { deleteMedia } from "@/lib/api"
import { getFullMediaUrl } from "@/lib/utils"
import { toast } from "sonner"
import { useNavigate } from "react-router-dom"
import { Modal } from "@/components/ui/modal"


interface MediaItem {
    id: number
    public_id: string
    url: string
    format: string
    width: number
    height: number
    size: number
    created_at: string
}

interface MediaGridProps {
    initialMedia: MediaItem[]
    onSelect?: (url: string) => void
    hideActions?: boolean
}

export function MediaGrid({ initialMedia, onSelect, hideActions = false }: MediaGridProps) {
    const navigate = useNavigate()
    const [deletingId, setDeletingId] = useState<number | null>(null)
    const [previewItem, setPreviewItem] = useState<MediaItem | null>(null)

    const getFileName = (url: string) => {
        try {
            return url.split('/').pop() || "Untitled"
        } catch (e) {
            return "Untitled"
        }
    }

    const copyToClipboard = (url: string) => {
        navigator.clipboard.writeText(url)
        toast.success("URL copied to clipboard")
    }

    const handleDelete = async (id: number, publicId: string) => {
        if (!confirm("Are you sure you want to delete this image?")) return

        setDeletingId(id)
        const result = await deleteMedia(id, publicId)

        if (result.success) {
            toast.success("Image deleted")
            window.location.reload()
        } else {
            toast.error("Failed to delete image")
        }
        setDeletingId(null)
    }

    if (!initialMedia || initialMedia.length === 0) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground">No media files found. Upload some images to get started.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {initialMedia.map((item) => (
                <Card key={item.id} className="overflow-hidden group bg-card border-border">
                    <CardContent className="p-0 relative aspect-square">
                        <div className="absolute inset-0 bg-muted/20">
                            {['mp4', 'webm', 'ogg', 'mov'].includes(item.format?.toLowerCase() || '') ? (
                                <div className="w-full h-full relative group/video">
                                    <video
                                        src={getFullMediaUrl(item.url)}
                                        className="w-full h-full object-cover"
                                        muted
                                        playsInline
                                        onMouseOver={(e) => (e.target as HTMLVideoElement).play()}
                                        onMouseOut={(e) => {
                                            const video = e.target as HTMLVideoElement;
                                            video.pause();
                                            video.currentTime = 0;
                                        }}
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                                        <Play className="w-8 h-8 text-white" />
                                    </div>
                                </div>
                            ) : (
                                <img
                                    src={getFullMediaUrl(item.url)}
                                    alt="Media"
                                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                                    loading="lazy"
                                />
                            )}
                        </div>

                        {/* Overlay Actions */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                            {onSelect && (
                                <Button
                                    onClick={() => onSelect(item.url)}
                                    className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold px-6"
                                >
                                    Select
                                </Button>
                            )}

                            <div className="flex items-center justify-center gap-2">
                                {!hideActions && (
                                    <>
                                        <Button
                                            size="icon"
                                            variant="secondary"
                                            onClick={() => copyToClipboard(item.url)}
                                            title="Copy URL"
                                        >
                                            <Copy className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="destructive"
                                            onClick={() => handleDelete(item.id, item.public_id)}
                                            disabled={deletingId === item.id}
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </>
                                )}
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-white hover:bg-white/20"
                                    onClick={() => setPreviewItem(item)}
                                    title="Preview"
                                >
                                    <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    className="text-white hover:bg-white/20"
                                    onClick={() => window.open(getFullMediaUrl(item.url), '_blank')}
                                    title="Open in new tab"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                    <div className="p-3 bg-muted/10 border-t border-border">
                        <p className="text-[10px] font-medium text-white truncate mb-1" title={getFileName(item.url)}>
                            {getFileName(item.url)}
                        </p>
                        <div className="text-[10px] text-muted-foreground flex justify-between">
                            <span>{item.format.toUpperCase()}</span>
                            <span>{Math.round(item.size / 1024)} KB</span>
                        </div>
                    </div>
                </Card>
            ))}

            <Modal
                isOpen={!!previewItem}
                onClose={() => setPreviewItem(null)}
                title={`Preview: ${previewItem ? getFileName(previewItem.url) : ''}`}
            >
                <div className="p-6 flex flex-col items-center gap-6">
                    <div className="w-full aspect-video rounded-xl overflow-hidden bg-black/40 flex items-center justify-center border border-white/5">
                        {previewItem && (
                            ['mp4', 'webm', 'ogg', 'mov'].includes(previewItem.format?.toLowerCase() || '') ? (
                                <video
                                    src={getFullMediaUrl(previewItem.url)}
                                    className="w-full h-full object-contain"
                                    controls
                                    autoPlay
                                />
                            ) : (
                                <img
                                    src={getFullMediaUrl(previewItem.url)}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                            )
                        )}
                    </div>
                    <div className="w-full flex flex-col gap-4">
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Filename:</span>
                                <span className="text-white font-medium">{previewItem && getFileName(previewItem.url)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Type:</span>
                                <span className="text-white font-medium">{previewItem?.format.toUpperCase()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Size:</span>
                                <span className="text-white font-medium">{previewItem && Math.round(previewItem.size / 1024)} KB</span>
                            </div>
                            <div className="pt-2 border-t border-white/5 overflow-hidden">
                                <p className="text-[10px] text-muted-foreground mb-1">Full Path:</p>
                                <p className="text-[10px] text-purple-branding break-all font-mono">{previewItem && getFullMediaUrl(previewItem.url)}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                className="flex-1 bg-purple-branding hover:bg-purple-branding/90 text-white font-bold"
                                onClick={() => {
                                    if (previewItem) copyToClipboard(previewItem.url)
                                }}
                            >
                                <Copy className="w-4 h-4 mr-2" />
                                Copy URL
                            </Button>
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => {
                                    if (previewItem) window.open(getFullMediaUrl(previewItem.url), '_blank')
                                }}
                            >
                                <ExternalLink className="w-4 h-4 mr-2" />
                                Open Original
                            </Button>
                        </div>
                    </div>
                </div>
            </Modal>
        </div>
    )
}
