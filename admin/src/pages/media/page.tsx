"use client"


import { MediaGrid } from "@/components/admin/media-grid"
import { MediaUploader } from "@/components/admin/media-uploader"
import { useState, useEffect } from "react"

export default function MediaPage() {
    const [media, setMedia] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchMedia = async () => {
        setLoading(true)
        try {
            const response = await fetch("/backend-api/get-media-library.php")
            if (response.ok) {
                const data = await response.json()
                setMedia(Array.isArray(data) ? data : [])
            }
        } catch (error) {
            console.error("Failed to fetch media:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMedia()
    }, [])

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <section className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Media Library</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Manage your images for blog posts and case studies.
                        </p>
                    </div>
                    {/* Pass onUploadSuccess to refresh grid */}
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={fetchMedia}>Refresh</Button>
                        <MediaUploader onUploadSuccess={fetchMedia} />
                    </div>
                </section>

                {loading ? (
                    <div className="text-center">Loading...</div>
                ) : (
                    <MediaGrid initialMedia={media} />
                )}
            </div>
        </>
    )
}

import { Button } from "@/components/ui/button"
