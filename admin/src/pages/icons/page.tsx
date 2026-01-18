
import { IconGrid } from "@/components/admin/icon-grid"
import { IconUploader } from "@/components/admin/icon-uploader"
import { uploadIcon, deleteIcon, getIcons } from "@/lib/api"

export const dynamic = 'force-dynamic'

export default async function IconsPage() {
    const icons = await getIcons();

    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Icon Library</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Manage SVG icons used across your services and products.
                        </p>
                    </div>
                    <IconUploader />
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-purple-branding" />
                            All Icons
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Total: {icons.length} icons
                        </p>
                    </div>

                    <IconGrid icons={icons} />
                </div>
            </div>
        </>
    )
}
