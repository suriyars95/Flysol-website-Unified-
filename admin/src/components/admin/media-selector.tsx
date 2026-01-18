"use client"

import { useState, useEffect } from "react"
import { Upload, ImageIcon, X, Loader2, Library } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Modal } from "@/components/ui/modal"
import { MediaGrid } from "@/components/admin/media-grid"
import { uploadMedia } from "@/lib/api"
import { getFullMediaUrl } from "@/lib/utils"
import { toast } from "sonner"

interface MediaSelectorProps {
    value: string
    onChange: (url: string) => void
    label?: string
    error?: string
}

export function MediaSelector({ value, onChange, label = "Media", error }: MediaSelectorProps) {
    const [isLibraryOpen, setIsLibraryOpen] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [mediaItems, setMediaItems] = useState<any[]>([])
    const [loadingLibrary, setLoadingLibrary] = useState(false)

    // Check if the current value is a video
    const isVideo = (url: string) => {
        return url.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i)
    }

    const fetchLibrary = async () => {
        setLoadingLibrary(true)
        try {
            const res = await fetch("/backend-api/get-media-library.php")
        } catch (err) {
            console.error("Failed to fetch media library:", err)
        } finally {
            setLoadingLibrary(false)
        }
    }

    useEffect(() => {
        if (isLibraryOpen) {
            fetchLibrary()
        }
    }, [isLibraryOpen])

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        const formData = new FormData()
        formData.append("file", file)

        try {
            const result = await uploadMedia(formData)
            if (result.success && result.data) {
                onChange(result.data.url)
                toast.success("Media uploaded and selected")
            } else {
                toast.error(result.message || "Upload failed")
            }
        } catch (err) {
            toast.error("An error occurred during upload")
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-white">{label}</label>

            <div className="flex flex-col gap-4">
                {/* Preview Area */}
                <div
                    className="relative aspect-video rounded-lg border-2 border-dashed border-border bg-steel/20 flex flex-col items-center justify-center overflow-hidden group"
                >
                    {value ? (
                        <>
                            {value.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i) ? (
                                <video
                                    src={getFullMediaUrl(value)}
                                    className="w-full h-full object-contain"
                                    muted
                                    loop
                                    playsInline
                                    onMouseOver={(e) => e.currentTarget.play()}
                                    onMouseOut={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
                                />
                            ) : (
                                <img
                                    src={getFullMediaUrl(value)}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => onChange("")}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-4">
                            <ImageIcon className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-xs text-muted-foreground">No media selected</p>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex flex-wrap gap-2">
                    <div className="relative">
                        <input
                            type="file"
                            id="media-upload-inner"
                            className="hidden"
                            accept=".jpg,.jpeg,.png,.gif,.webp,.avif,.mp4,.webm,.ogg,.mov"
                            onChange={handleUpload}
                            disabled={isUploading}
                        />
                        <label htmlFor="media-upload-inner">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                asChild
                                disabled={isUploading}
                                className="bg-steel/40 border-border hover:bg-steel/60 hover:text-white"
                            >
                                <span>
                                    {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                                    Upload New
                                </span>
                            </Button>
                        </label>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsLibraryOpen(true)}
                        className="bg-steel/40 border-border hover:bg-steel/60 hover:text-white"
                    >
                        <Library className="w-4 h-4 mr-2" />
                        Choose Existing
                    </Button>
                </div>
            </div>

            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

            {/* Library Modal */}
            <Modal
                isOpen={isLibraryOpen}
                onClose={() => setIsLibraryOpen(false)}
                title="Select from Media Library"
            >
                <div className="max-h-[70vh] overflow-y-auto p-4 custom-scrollbar">
                    {loadingLibrary ? (
                        <div className="flex justify-center items-center h-48">
                            <Loader2 className="w-8 h-8 animate-spin text-purple-branding" />
                        </div>
                    ) : (
                        <MediaGrid
                            initialMedia={mediaItems}
                            onSelect={(url) => {
                                onChange(url);
                                setIsLibraryOpen(false);
                            }}
                            hideActions={true}
                        />
                    )}
                </div>
            </Modal>
        </div>
    )
}
