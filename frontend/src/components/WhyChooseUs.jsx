import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import { fetchWhyFlysol } from '../api/api';

const WhyChooseUs = () => {
    const [whyData, setWhyData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getWhyData = async () => {
            try {
                const data = await fetchWhyFlysol();
                if (data && data.title) {
                    setWhyData(data);
                }
            } catch (error) {
                console.error("Error fetching why content:", error);
            } finally {
                setLoading(false);
            }
        };
        getWhyData();
    }, []);

    const renderFormattedText = (text) => {
        if (!text) return "";
        const parts = text.split(/(\[b\].*?\[\/b\]|\[i\].*?\[\/i\]|\[g\].*?\[\/g\])/g);
        return parts.map((part, index) => {
            if (part.startsWith('[b]') && part.endsWith('[/b]')) {
                return <strong key={index} className="font-bold text-white">{part.slice(3, -4)}</strong>;
            } else if (part.startsWith('[i]') && part.endsWith('[/i]')) {
                return <em key={index} className="italic">{part.slice(3, -4)}</em>;
            } else if (part.startsWith('[g]') && part.endsWith('[/g]')) {
                return (
                    <span key={index} className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
                        {part.slice(3, -4)}
                    </span>
                );
            }
            return part.split('\n').map((line, i) => (
                <span key={`${index}-${i}`}>
                    {line}
                    {i < part.split('\n').length - 1 && <br />}
                </span>
            ));
        });
    };

    const DynamicIcon = ({ name, size = 32 }) => {
        const IconComponent = LucideIcons[name] || LucideIcons.HelpCircle;
        return <IconComponent size={size} />;
    };

    if (loading || !whyData) {
        return (
            <section className="py-24 bg-background relative overflow-hidden min-h-[400px] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent animate-spin rounded-full" />
            </section>
        );
    }

    return (
        <section className="py-24 bg-background relative overflow-hidden">
            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-start">

                    {/* Left Column: Sticky Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="lg:sticky lg:top-32"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wider uppercase mb-8">
                            {whyData.badge_text}
                        </div>

                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-text mb-8 leading-[1.1]">
                            {renderFormattedText(whyData.title)}
                        </h2>

                        <p className="text-gray-400 text-lg leading-relaxed mb-8">
                            {renderFormattedText(whyData.description)}
                        </p>

                        <div className="flex items-center gap-8">
                            {whyData.stats && whyData.stats.map((stat, idx) => (
                                <div key={idx} className="flex items-center gap-8">
                                    <div>
                                        <h4 className="text-4xl font-bold text-white mb-1">{stat.value}</h4>
                                        <p className="text-sm text-gray-500 uppercase tracking-wider">{stat.label}</p>
                                    </div>
                                    {idx < whyData.stats.length - 1 && <div className="w-px h-12 bg-white/10" />}
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Column: Grid of Cards */}
                    <div className="grid md:grid-cols-2 gap-6">
                        {whyData.reasons && whyData.reasons.map((item, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                                className="group relative rounded-3xl overflow-hidden min-h-[280px] bg-zinc-900"
                            >
                                {/* Running Light Border */}
                                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0_340deg,#8000FF_360deg)] animate-[spin_4s_linear_infinite]" />
                                </div>
                                <div className="absolute inset-[1px] bg-zinc-900 rounded-[23px] z-0" />

                                {/* Content */}
                                <div className="relative z-10 p-8 flex flex-col h-full">
                                    <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-primary mb-6 shadow-sm group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                                        <DynamicIcon name={item.icon} />
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-4 group-hover:text-primary transition-colors">{item.title}</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Background Decorations */}
            <div className="absolute right-0 bottom-0 w-[40vh] h-[40vh] md:w-[500px] md:h-[500px] bg-primary/5 rounded-full blur-[80px] md:blur-[120px] translate-x-1/2 translate-y-1/2 pointer-events-none" />
        </section>
    );
};

export default WhyChooseUs;
