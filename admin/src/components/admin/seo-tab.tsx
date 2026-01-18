"use client"

import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { AlertCircle, Globe } from "lucide-react"
import { MediaSelector } from "@/components/admin/media-selector"

export interface SEOData {
    seo_title: string
    meta_description: string
    focus_keywords: string
    slug?: string
    canonical_url?: string
    no_index: boolean | number
    og_image?: string
    schema_type?: string
}

interface SEOTabProps {
    data: SEOData
    onChange: (field: keyof SEOData, value: string | boolean | number) => void
    showSlug?: boolean
    schemaTypes?: Array<{ value: string; label: string }>
}

export function SEOTab({ data, onChange, showSlug = true, schemaTypes }: SEOTabProps) {
    const noIndexChecked = data.no_index === true || data.no_index === 1

    // Default schema types if not provided
    const defaultSchemaTypes = [
        { value: "WebPage", label: "WebPage" },
        { value: "AboutPage", label: "About Page" },
        { value: "ContactPage", label: "Contact Page" },
        { value: "FAQPage", label: "FAQ Page" }
    ]

    const availableSchemaTypes = schemaTypes || defaultSchemaTypes

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-lg flex gap-3 text-blue-400 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p>
                    Leave fields empty to fallback to <strong>Global SEO Settings</strong>.
                    <br />
                    Search engines may take some time to reflect these changes.
                </p>
            </div>

            {/* SEO Title */}
            <div className="space-y-2">
                <div className="flex justify-between">
                    <Label className="text-white">SEO Title</Label>
                    <span className={`text-xs ${data.seo_title?.length > 60 ? 'text-amber-500 font-bold' : 'text-muted-foreground'}`}>
                        {data.seo_title?.length || 0}/60
                    </span>
                </div>
                <Input
                    value={data.seo_title || ""}
                    onChange={(e) => onChange("seo_title", e.target.value)}
                    placeholder="Page Title | Brand Name"
                />
            </div>

            {/* Meta Description */}
            <div className="space-y-2">
                <div className="flex justify-between">
                    <Label className="text-white">Meta Description</Label>
                    <span className={`text-xs ${data.meta_description?.length > 160 ? 'text-amber-500 font-bold' : 'text-muted-foreground'}`}>
                        {data.meta_description?.length || 0}/160
                    </span>
                </div>
                <Textarea
                    value={data.meta_description || ""}
                    onChange={(e) => onChange("meta_description", e.target.value)}
                    placeholder="A brief summary of the page content for search results..."
                    rows={3}
                />
            </div>

            {/* Focus Keywords */}
            <div className="space-y-2">
                <Label className="text-white">Focus Keywords</Label>
                <Input
                    value={data.focus_keywords || ""}
                    onChange={(e) => onChange("focus_keywords", e.target.value)}
                    placeholder="keyword1, keyword2, keyword3"
                />
                <p className="text-xs text-muted-foreground">Comma separated keywords.</p>
            </div>

            {/* OG Image */}
            <div className="space-y-2">
                <Label className="text-white">Open Graph Image</Label>
                <MediaSelector
                    value={data.og_image || ""}
                    onChange={(url) => onChange("og_image", url)}
                    label=""
                />
                <p className="text-xs text-muted-foreground">
                    Recommended size: 1200x630px. Used when sharing on social media.
                </p>
            </div>

            {/* Schema Type */}
            <div className="space-y-2">
                <Label className="text-white">Schema Type</Label>
                <select
                    value={data.schema_type || availableSchemaTypes[0].value}
                    onChange={(e) => onChange("schema_type", e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-md text-white focus:outline-none focus:ring-2 focus:ring-purple-branding"
                >
                    {availableSchemaTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </select>
                <p className="text-xs text-muted-foreground">
                    Select the schema.org type for structured data (helps search engines understand your content).
                </p>
            </div>

            {/* URL Slug (Optional) */}
            {showSlug && (
                <div className="space-y-2">
                    <Label className="text-white">URL Slug</Label>
                    <div className="flex items-center gap-2">
                        <span className="text-muted-foreground text-sm">/</span>
                        <Input
                            value={data.slug || ""}
                            onChange={(e) => onChange("slug", e.target.value)}
                            placeholder="page-url-slug"
                            className="font-mono text-sm"
                        />
                    </div>
                </div>
            )}

            {/* Canonical URL */}
            <div className="space-y-2">
                <Label className="text-white">Canonical URL</Label>
                <div className="flex gap-2">
                    <Globe className="w-4 h-4 text-muted-foreground mt-3" />
                    <Input
                        value={data.canonical_url || ""}
                        onChange={(e) => onChange("canonical_url", e.target.value)}
                        placeholder="https://example.com/original-page"
                    />
                </div>
            </div>

            {/* Index / No-Index */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-black/20">
                <div className="space-y-0.5">
                    <Label className="text-white text-base">Discourage Search Engines</Label>
                    <p className="text-sm text-muted-foreground">
                        Prevent this page from being indexed (no-index).
                    </p>
                </div>
                <Switch
                    checked={noIndexChecked}
                    onCheckedChange={(checked) => onChange("no_index", checked ? 1 : 0)}
                />
            </div>
        </div>
    )
}
