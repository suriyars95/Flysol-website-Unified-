"use client"

import { useState } from "react"
import { Upload, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { uploadMedia } from "@/lib/api"
import { toast } from "sonner"

interface MediaUploaderProps {
    onUploadSuccess?: () => void
}

export function MediaUploader({ onUploadSuccess }: MediaUploaderProps) {
    const [isUploading, setIsUploading] = useState(false)

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        const formData = new FormData()
        formData.append("file", file)

        try {
            const result = await uploadMedia(formData)

            if (result.success) {
                toast.success("Image uploaded successfully")
                if (onUploadSuccess) {
                    onUploadSuccess()
                }
            } else {
                toast.error(result.message || "Failed to upload image")
            }
        } catch (error) {
            toast.error("An error occurred during upload")
        } finally {
            setIsUploading(false)
            // Reset input
            e.target.value = ""
        }
    }

    return (
        <div className="relative">
            <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".jpg,.jpeg,.png,.gif,.webp,.avif,.mp4,.webm,.ogg,.mov"
                onChange={handleFileChange}
                disabled={isUploading}
            />
            <label htmlFor="file-upload">
                <Button variant="default" className="cursor-pointer" asChild disabled={isUploading}>
                    <span>
                        {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                        Upload Media
                    </span>
                </Button>
            </label>
        </div>
    )
}
