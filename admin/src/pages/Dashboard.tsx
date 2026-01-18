"use client"

import { useState, useEffect } from "react"
import { Sidebar } from "@/components/admin/sidebar"
import { TopBar } from "@/components/admin/top-bar"
import { StatCard } from "@/components/admin/stat-card"
import {
  Users,
  TrendingUp,
  Newspaper,
  FileCheck,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Link } from "react-router-dom"
import { getDashboardStats } from "@/lib/api"

const API_BASE_URL = '/backend-api'

interface Lead {
  id: number;
  name: string;
  email: string;
  status: string;
  created_at: string;
}

interface DashboardMetrics {
  totalVisitors: string;
  formLeads: number;
  activePosts: number;
  contentHealth: {
    published: number;
    drafts: number;
    score: number;
  };
}

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalVisitors: "-",
    formLeads: 0,
    activePosts: 0,
    contentHealth: { published: 0, drafts: 0, score: 0 }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Leads (using existing PHP API to keep consistency as requested)
        const leadsResponse = await fetch(`${API_BASE_URL}/get-leads.php`)
        if (leadsResponse.ok) {
          const leadsData = await leadsResponse.json()
          if (Array.isArray(leadsData)) {
            setLeads(leadsData.slice(0, 5))
          }
        }

        // Fetch Dashboard Stats (Server Action)
        const stats = await getDashboardStats();
        setMetrics(stats);

      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground tracking-tight">Dashboard Overview</h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Welcome back. Here's what's happening across Flysol CMS.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="bg-muted/50 border-input text-foreground hover:bg-muted font-bold">
              Export Report
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
              Custom View
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard label="Total Visitors" value={metrics.totalVisitors} change="+12.3%" icon={TrendingUp} color="blue" />
          <StatCard label="Form Leads" value={metrics.formLeads.toString()} change="+5.7%" icon={Users} color="purple" />
          <StatCard label="Active Posts" value={metrics.activePosts.toString()} change="+2.1%" icon={Newspaper} color="phlox" />
          <StatCard label="Content Health" value={`${metrics.contentHealth.score}%`} change="Stable" icon={FileCheck} color="blue" />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Leads */}
        <Card className="lg:col-span-2 p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Users className="w-4 h-4 text-cyber-blue" />
              Recent Form Submissions
            </h3>
            <Link to="/leads">
              <Button variant="link" className="text-cyber-blue text-xs p-0 h-auto font-bold">
                View All Leads
              </Button>
            </Link>
          </div>
          <div className="space-y-0 border border-border rounded-lg overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground animate-pulse">Loading latest leads...</div>
            ) : leads.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">No recent inquiries.</div>
            ) : (
              leads.map((lead, i) => (
                <div
                  key={lead.id || i}
                  className="flex items-center justify-between p-4 bg-background/50 border-b border-border last:border-0 hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-cyber-blue text-sm">
                      {lead.name ? lead.name[0] : '?'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground group-hover:text-cyber-blue transition-colors">
                        {lead.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{lead.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] uppercase tracking-wider px-2 py-0.5 mb-1",
                        lead.status === "New"
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-500"
                          : lead.status === "Contacted"
                            ? "border-cyber-blue/50 bg-cyber-blue/10 text-cyber-blue"
                            : "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {lead.status}
                    </Badge>
                    <p className="text-[10px] text-muted-foreground font-mono">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Content Status */}
        <Card className="p-6 bg-card border-border">
          <h3 className="font-bold text-foreground mb-6 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-purple-branding" />
            Content Health
          </h3>
          <div className="space-y-6">
            {[
              { label: "Published Content", count: metrics.contentHealth.published, progress: metrics.contentHealth.score, color: "bg-emerald-400" },
              { label: "Drafts / Inactive", count: metrics.contentHealth.drafts, progress: 100 - metrics.contentHealth.score, color: "bg-phlox-action" },
            ].map((item, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{item.label}</span>
                  <span className="text-foreground font-bold">{item.count}</span>
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn("h-full rounded-full shadow-[0_0_10px_rgba(255,255,255,0.1)]", item.color)}
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-border space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-phlox-action/5 border border-phlox-action/20">
              <AlertTriangle className="w-5 h-5 text-phlox-action shrink-0" />
              <div>
                <p className="text-xs font-bold text-foreground">System Status</p>
                <p className="text-[10px] text-muted-foreground">All systems operational</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="ml-auto h-6 w-6 text-muted-foreground hover:text-foreground"
              >
                <ArrowUpRight className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* FormManager removed as per user request */}
    </div>
  )
}
