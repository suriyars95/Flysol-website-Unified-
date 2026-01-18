"use client"

import { CheckCircle2, AlertCircle, Info } from "lucide-react"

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

interface SEOCheckerProps {
    seoData: SEOData
    content?: string
    images?: Array<{ url: string; alt?: string }>
}

interface SEORule {
    id: string
    label: string
    passed: boolean
    message: string
}

export function SEOChecker({ seoData, content = "", images = [] }: SEOCheckerProps) {
    const rules: SEORule[] = [
        {
            id: "title",
            label: "SEO title present",
            passed: !!seoData.seo_title && seoData.seo_title.length > 0,
            message: seoData.seo_title ? "Title is set" : "Add an SEO title"
        },
        {
            id: "description",
            label: "Meta description present",
            passed: !!seoData.meta_description && seoData.meta_description.length > 0,
            message: seoData.meta_description ? "Description is set" : "Add a meta description"
        },
        {
            id: "keywords",
            label: "Keywords used in content",
            passed: checkKeywordsInContent(seoData.focus_keywords, content),
            message: checkKeywordsInContent(seoData.focus_keywords, content)
                ? "Keywords found in content"
                : "Use focus keywords in your content"
        },
        {
            id: "alt",
            label: "Images have alt text",
            passed: checkImagesHaveAlt(images),
            message: checkImagesHaveAlt(images)
                ? "All images have alt text"
                : "Add alt text to all images"
        }
    ]

    const passedCount = rules.filter(r => r.passed).length
    const totalCount = rules.length
    const score = Math.round((passedCount / totalCount) * 100)

    const getHealthStatus = () => {
        if (score >= 75) return { text: "Good", color: "emerald" }
        if (score >= 50) return { text: "Needs Work", color: "amber" }
        return { text: "Poor", color: "red" }
    }

    const health = getHealthStatus()

    return (
        <div className="rounded-xl border border-border bg-steel/20 p-4 space-y-3">
            <div className={`flex items-center justify-between p-3 rounded-lg bg-${health.color}-500/10 border border-${health.color}-500/20`}>
                <div className="flex items-center gap-2">
                    <Info className={`w-5 h-5 text-${health.color}-500`} />
                    <span className={`font-semibold text-${health.color}-500`}>
                        SEO Health: {health.text}
                    </span>
                </div>
                <span className={`text-sm text-${health.color}-500`}>
                    {passedCount}/{totalCount}
                </span>
            </div>

            <div className="space-y-2">
                {rules.map(rule => (
                    <div key={rule.id} className="flex items-start gap-2 text-sm">
                        {rule.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5" />
                        ) : (
                            <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5" />
                        )}
                        <div className="flex-1">
                            <div className={rule.passed ? "text-white" : "text-amber-400"}>
                                {rule.label}
                            </div>
                            {!rule.passed && (
                                <div className="text-xs text-muted-foreground mt-0.5">
                                    {rule.message}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function checkKeywordsInContent(keywords: string, content: string): boolean {
    if (!keywords || !content) return false

    const keywordList = keywords.split(',').map(k => k.trim().toLowerCase())
    const contentLower = content.toLowerCase()

    return keywordList.some(keyword => contentLower.includes(keyword))
}

function checkImagesHaveAlt(images: Array<{ url: string; alt?: string }>): boolean {
    if (images.length === 0) return true // No images = pass
    return images.every(img => !!img.alt && img.alt.length > 0)
}
