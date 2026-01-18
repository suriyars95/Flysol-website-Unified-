"use client"

import { useState } from "react"
import {
    Monitor, Code, TrendingUp, Cpu, Shield, Server,
    Cloud, Database, Smartphone, Globe, Lock, Zap,
    LayoutDashboard, Workflow, ShoppingBag, Receipt,
    Users, LifeBuoy, Brain, Rocket, Target, Award
} from "lucide-react"

const iconOptions = [
    { id: "Monitor", icon: Monitor, label: "Monitor" },
    { id: "Code", icon: Code, label: "Code" },
    { id: "TrendingUp", icon: TrendingUp, label: "Trending Up" },
    { id: "Cpu", icon: Cpu, label: "CPU" },
    { id: "Shield", icon: Shield, label: "Shield" },
    { id: "Server", icon: Server, label: "Server" },
    { id: "Cloud", icon: Cloud, label: "Cloud" },
    { id: "Database", icon: Database, label: "Database" },
    { id: "Smartphone", icon: Smartphone, label: "Smartphone" },
    { id: "Globe", icon: Globe, label: "Globe" },
    { id: "Lock", icon: Lock, label: "Lock" },
    { id: "Zap", icon: Zap, label: "Zap" },
    { id: "LayoutDashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "Workflow", icon: Workflow, label: "Workflow" },
    { id: "ShoppingBag", icon: ShoppingBag, label: "Shopping" },
    { id: "Receipt", icon: Receipt, label: "Receipt" },
    { id: "Users", icon: Users, label: "Users" },
    { id: "LifeBuoy", icon: LifeBuoy, label: "Support" },
    { id: "Brain", icon: Brain, label: "AI/Brain" },
    { id: "Rocket", icon: Rocket, label: "Rocket" },
    { id: "Target", icon: Target, label: "Target" },
    { id: "Award", icon: Award, label: "Award" }
]

interface IconSelectorProps {
    selectedIcon: string
    onSelect: (iconId: string) => void
}

export function IconSelector({ selectedIcon, onSelect }: IconSelectorProps) {
    const [isOpen, setIsOpen] = useState(false)

    const SelectedIconComponent = iconOptions.find(opt => opt.id === selectedIcon)?.icon || Monitor

    return (
        <div className="relative">
            <label className="text-sm font-medium text-white mb-2 block">Icon</label>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-md border border-input bg-background text-white hover:bg-white/5 transition-colors"
            >
                <SelectedIconComponent size={24} className="text-primary" />
                <span className="flex-1 text-left">{iconOptions.find(opt => opt.id === selectedIcon)?.label || "Select Icon"}</span>
                <svg className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute z-50 mt-2 w-full max-h-80 overflow-y-auto rounded-lg border border-border bg-steel shadow-lg">
                    <div className="grid grid-cols-3 gap-2 p-3">
                        {iconOptions.map((option) => {
                            const IconComponent = option.icon
                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => {
                                        onSelect(option.id)
                                        setIsOpen(false)
                                    }}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-lg transition-all hover:bg-white/10 ${selectedIcon === option.id ? 'bg-primary/20 border border-primary' : 'border border-transparent'
                                        }`}
                                >
                                    <IconComponent size={28} className={selectedIcon === option.id ? 'text-primary' : 'text-gray-400'} />
                                    <span className="text-xs text-gray-400">{option.label}</span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export { iconOptions }
