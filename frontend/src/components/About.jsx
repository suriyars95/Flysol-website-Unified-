import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { fetchHomeAbout } from '../api/api';

const About = () => {
    const [aboutData, setAboutData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getAboutData = async () => {
            try {
                const data = await fetchHomeAbout();
                if (data && data.title) {
                    setAboutData(data);
                }
            } catch (error) {
                console.error("Error fetching about data:", error);
            } finally {
                setLoading(false);
            }
        };
        getAboutData();
    }, []);

    const renderFormattedText = (text) => {
        if (!text) return "";

        // Split by our custom tags
        const parts = text.split(/(\[b\].*?\[\/b\]|\[i\].*?\[\/i\]|\[g\].*?\[\/g\])/g);

        return parts.map((part, index) => {
            if (part.startsWith('[b]') && part.endsWith('[/b]')) {
                return <strong key={index} className="font-bold text-white">{part.slice(3, -4)}</strong>;
            } else if (part.startsWith('[i]') && part.endsWith('[/i]')) {
                return <em key={index} className="italic">{part.slice(3, -4)}</em>;
            } else if (part.startsWith('[g]') && part.endsWith('[/g]')) {
                return (
                    <span key={index} className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                        {part.slice(3, -4)}
                    </span>
                );
            }
            // Handle newlines as <br />
            return part.split('\n').map((line, i) => (
                <span key={`${index}-${i}`}>
                    {line}
                    {i < part.split('\n').length - 1 && <br />}
                </span>
            ));
        });
    };

    if (loading || !aboutData) {
        return (
            <section id="about" className="py-24 bg-background relative overflow-hidden min-h-[600px] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent animate-spin rounded-full" />
            </section>
        );
    }

    return (
        <section id="about" className="py-24 bg-background relative overflow-hidden">
            {/* Ambient Background Elements */}
            <div className="absolute top-0 right-0 w-[50vh] h-[50vh] md:w-[800px] md:h-[800px] bg-primary/5 rounded-full blur-[80px] md:blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[40vh] h-[40vh] md:w-[600px] md:h-[600px] bg-accent/5 rounded-full blur-[60px] md:blur-[100px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                <div className="grid lg:grid-cols-2 gap-16 items-center">

                    {/* Left Column: Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wider uppercase mb-8">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            {aboutData.badge_text}
                        </div>

                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-text mb-8 leading-[1.1]">
                            {renderFormattedText(aboutData.title)}
                        </h2>

                        <p className="text-gray-400 text-lg leading-relaxed mb-8">
                            {renderFormattedText(aboutData.description)}
                        </p>

                        <div className="space-y-4 mb-10">
                            {aboutData.points && aboutData.points.map((item, index) => (
                                <div key={index} className="flex items-center gap-3 text-gray-300">
                                    <CheckCircle2 className="text-accent" size={20} />
                                    <span>{item}</span>
                                </div>
                            ))}
                        </div>

                        <button className="group relative px-8 py-4 bg-white/5 border border-white/10 hover:border-primary/50 rounded-xl overflow-hidden transition-all duration-300">
                            <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <span className="relative flex items-center gap-2 font-semibold text-text group-hover:text-primary transition-colors">
                                Discover More
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </span>
                        </button>
                    </motion.div>

                    {/* Right Column: Visual Showcase */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="relative"
                    >
                        <div className="relative z-10 grid grid-cols-2 gap-4">
                            {aboutData.stats && aboutData.stats.slice(0, 4).map((stat, idx) => (
                                <div
                                    key={idx}
                                    className={`p-6 rounded-3xl border border-white/5 shadow-2xl backdrop-blur-sm transition-colors hover:border-primary/30 ${idx === 1 ? 'bg-zinc-900 group relative overflow-hidden' :
                                        idx === 2 ? 'bg-zinc-900 h-48 flex flex-col justify-end group overflow-hidden relative' :
                                            idx === 3 ? 'bg-gradient-to-br from-primary to-accent flex items-center justify-between text-white' :
                                                'bg-card'
                                        }`}
                                >
                                    {idx === 1 && <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />}
                                    {idx === 2 && <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-accent/20 transition-colors" />}

                                    <div className={`${idx === 3 ? '' : 'relative z-10'}`}>
                                        {idx === 3 && <p className="text-sm font-medium opacity-80 mb-1">{stat.label}</p>}
                                        <h4 className={`${idx === 3 ? 'text-2xl' : 'text-4xl'} font-bold ${idx === 3 ? 'text-white' :
                                                idx === 0 ? 'text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60' :
                                                    'text-primary'
                                            } mb-2`}>
                                            {stat.value}
                                        </h4>
                                        {idx !== 3 && <p className="text-sm text-gray-400">{stat.label}</p>}
                                    </div>

                                    {idx === 3 && (
                                        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                            <ArrowRight size={20} className="-rotate-45" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Decorative Blur behind grid */}
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/20 blur-3xl -z-10 opacity-60" />
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default About;
