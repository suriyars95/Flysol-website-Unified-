
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

export default function CareersPage() {
    return (
        <>
            <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Careers & Recruitment</h1>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Manage job openings, recruitment pipelines, and company career information.
                        </p>
                    </div>
                    <Button className="bg-purple-branding hover:bg-purple-branding/90 text-white font-bold gap-2">
                        <Plus className="w-4 h-4" />
                        Post New Job
                    </Button>
                </div>

                <div className="rounded-xl border border-border bg-steel/20 overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 border-b border-white/10">
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Job Title</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Department</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Status</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Expiry Date</th>
                                <th className="px-6 py-4 text-right"></th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                                    No job openings found. Click "Post New Job" to start recruiting.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}
