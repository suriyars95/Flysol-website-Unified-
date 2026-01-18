"use client"

import { useState, useEffect } from "react"
import {
    Search, Filter, Calendar,
    MoreVertical, Mail,
    MessageSquare, Clock,
    AlertCircle, ExternalLink
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"


const API_BASE_URL = '/backend-api'

interface Lead {
    id: number;
    name: string;
    email: string;
    phone?: string;
    message: string;
    page_source: string;
    status: string;
    created_at: string;
}

export default function LeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")

    useEffect(() => {
        fetchLeads()
    }, [])

    const fetchLeads = async () => {
        setLoading(true)
        try {
            const response = await fetch(`${API_BASE_URL}/get-leads.php`)
            const rawText = await response.text()

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`)

            try {
                const data = JSON.parse(rawText)
                // Safely handle both array and object-wrapped responses
                if (Array.isArray(data)) {
                    setLeads(data)
                } else if (data && data.data && Array.isArray(data.data)) {
                    setLeads(data.data)
                } else {
                    setLeads([])
                }
            } catch (e) {
                console.error("Error parsing leads JSON:", e)
                setLeads([])
            }
        } catch (error) {
            console.error("LeadsPage: Error fetching leads:", error)
        } finally {
            setLoading(false)
        }
    }

    const updateStatus = async (id: number, newStatus: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/update-lead-status.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status: newStatus })
            })
            const result = await response.json()
            if (result.status === 'success') {
                fetchLeads()
            }
        } catch (error) {
            console.error("Error updating status:", error)
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "New": return "bg-blue-950/50 text-blue-400 border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.2)]"
            case "Contacted": return "bg-purple-950/50 text-purple-400 border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.2)]"
            case "Closed": return "bg-zinc-900/50 text-zinc-400 border-zinc-700 shadow-none"
            default: return "bg-zinc-900 text-white border-zinc-800"
        }
    }

    const filteredLeads = leads.filter(lead =>
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.message.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <>
            <div className="p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground tracking-tight">Leads & Form Submissions</h1>
                        <p className="text-muted-foreground">Manage incoming inquiries and consultation requests.</p>
                    </div>
                    <Button className="bg-purple-branding hover:bg-purple-branding/90 text-white gap-2 shadow-[0_0_20px_rgba(128,0,255,0.3)]">
                        <ExternalLink className="w-4 h-4" />
                        Export CSV
                    </Button>
                </div>

                <Card className="bg-card border-border backdrop-blur-sm">
                    <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search leads..."
                                className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-purple-branding/50 transition-all text-foreground"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" className="border-border text-foreground hover:bg-muted" onClick={fetchLeads}>
                                Refresh
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="rounded-xl border border-border bg-card overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="bg-muted/50 border-b border-border">
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">User Info</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Phone</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Message</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Source</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Status</th>
                                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Date</th>
                                <th className="px-6 py-4 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-8 h-8 border-2 border-purple-branding border-t-transparent rounded-full animate-spin" />
                                            <p>Loading leads...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredLeads.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                        <div className="flex flex-col items-center gap-2">
                                            <AlertCircle className="w-8 h-8 opacity-20" />
                                            <p>No leads found.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredLeads.map((lead) => (
                                    <tr key={lead.id} className="hover:bg-muted/50 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-foreground">{lead.name}</span>
                                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Mail className="w-3 h-3" />
                                                    {lead.email}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm text-foreground font-medium">
                                                    {lead.phone || "-"}
                                                </span>
                                                {lead.phone && (
                                                    <a
                                                        href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="h-6 w-6 rounded-full bg-green-500/10 hover:bg-green-500/20 text-green-500 flex items-center justify-center transition-colors border border-green-500/20"
                                                        title="Chat on WhatsApp"
                                                    >
                                                        <MessageSquare className="w-3 h-3 fill-current" />
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 max-w-xs">
                                            <p className="text-xs text-muted-foreground line-clamp-2">“{lead.message}”</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-muted border border-border text-muted-foreground">
                                                {lead.page_source}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={lead.status}
                                                onChange={(e) => updateStatus(lead.id, e.target.value)}
                                                className={cn(
                                                    "text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border outline-none cursor-pointer transition-all appearance-none text-center min-w-[100px]",
                                                    "focus:ring-2 focus:ring-ring",
                                                    "[&>option]:bg-background [&>option]:text-foreground [&>option]:py-2",
                                                    getStatusColor(lead.status)
                                                )}
                                            >
                                                <option value="New">⭐ NEW</option>
                                                <option value="Contacted">📩 CONTACTED</option>
                                                <option value="Closed">✅ CLOSED</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col text-[10px] text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {new Date(lead.created_at).toLocaleDateString()}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(lead.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                                                <MoreVertical className="w-4 h-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}
