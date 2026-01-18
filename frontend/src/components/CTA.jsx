import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

const words = ["Transform", "Elevate", "Scale", "Innovate"];

const RotatingText = () => {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % words.length);
        }, 2500);
        return () => clearInterval(interval);
    }, []);

    return (
        <span className="inline-block relative h-[1.2em] w-[5.5em] align-top overflow-hidden text-left ml-2 md:ml-4">
            <AnimatePresence mode="popLayout">
                <motion.span
                    key={index}
                    initial={{ y: "100%", opacity: 0, rotateX: -90 }}
                    animate={{ y: 0, opacity: 1, rotateX: 0 }}
                    exit={{ y: "-100%", opacity: 0, rotateX: 90 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="absolute inset-0 text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient bg-300%"
                >
                    {words[index]}
                </motion.span>
            </AnimatePresence>
        </span>
    );
};

const CTA = ({ onStartProject }) => {
    return (
        <section className="py-32 bg-zinc-950 relative overflow-hidden flex items-center justify-center min-h-[600px]">
            {/* Background Ambience */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vh] h-[40vh] md:w-[600px] md:h-[600px] bg-primary/20 rounded-full blur-[80px] md:blur-[120px] animate-pulse" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[20vh] h-[20vh] md:w-[300px] md:h-[300px] bg-accent/20 rounded-full blur-[60px] md:blur-[80px]" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    whileInView={{ opacity: 1, scale: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
                    className="max-w-4xl mx-auto"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-primary text-sm font-bold tracking-wider uppercase mb-8 backdrop-blur-md"
                    >
                        <Sparkles size={16} />
                        Let's Work Together
                    </motion.div>

                    <h2 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight tracking-tight flex flex-col md:block items-center justify-center">
                        Ready to <RotatingText /> <br />
                        Your Business?
                    </h2>

                    <p className="text-gray-400 text-xl md:text-2xl max-w-2xl mx-auto mb-12 leading-relaxed">
                        Join hundreds of successful companies who have elevated their digital presence with Flysol Tech.
                    </p>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onStartProject}
                        className="group relative px-12 py-6 bg-white text-zinc-900 rounded-2xl font-bold text-xl overflow-hidden shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] transition-all duration-300"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:animate-shimmer" />
                        <span className="relative z-10 flex items-center gap-3">
                            Start Your Project
                            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </span>
                    </motion.button>
                </motion.div>
            </div>
        </section>
    );
};

export default CTA;
