import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    ShoppingBag, Workflow, LayoutDashboard, Receipt, Users, LifeBuoy, ArrowRight,
    Monitor, Code, TrendingUp, Cpu, Server, Shield
} from 'lucide-react';
import { fetchProducts } from '../api/api'; // Remove or comment

const iconMap = {
    ShoppingBag: <ShoppingBag size={32} />,
    Workflow: <Workflow size={32} />,
    LayoutDashboard: <LayoutDashboard size={32} />,
    Receipt: <Receipt size={32} />,
    Users: <Users size={32} />,
    LifeBuoy: <LifeBuoy size={32} />,
    Monitor: <Monitor size={32} />,
    Code: <Code size={32} />,
    TrendingUp: <TrendingUp size={32} />,
    Cpu: <Cpu size={32} />,
    Server: <Server size={32} />,
    Shield: <Shield size={32} />
};

// Static solutions removed. Products are now fetched dynamically from the database.

import LoadingFallback from './LoadingFallback';

const SolutionsProducts = ({ isPreview = false, products = [] }) => {
    // const [products, setProducts] = useState([]);
    // const [loading, setLoading] = useState(true);

    /* useEffect(() => {
        const getProducts = async () => {
            const data = await fetchProducts();
            if (data && data.length > 0) {
                setProducts(data);
            }
            setLoading(false);
        };
        getProducts();
    }, []); */

    /* if (loading) {
        return <LoadingFallback />;
    } */

    const displayedSolutions = isPreview
        ? (products.length > 0 ? products.slice(0, 6) : [])
        : products;

    return (
        <section className="py-24 bg-black relative overflow-hidden">
            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wider uppercase mb-6"
                    >
                        Our Products
                    </motion.div>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl font-bold text-white mb-6"
                    >
                        Purpose-Built Platforms for <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Exponential Growth</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-gray-400 text-lg"
                    >
                        We position Flysol as your product-driven technology partner, offering scalable, reusable systems that automate workflows and accelerate your business.
                    </motion.p>
                </div>

                {/* Grid Layout */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                    {displayedSolutions.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative bg-zinc-900 rounded-3xl p-1 overflow-hidden"
                        >
                            {/* Hover Border Effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="relative bg-zinc-950 h-full rounded-[20px] p-8 flex flex-col hover:bg-zinc-900/80 transition-colors duration-300">
                                {/* Icon */}
                                <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-lg border border-white/5">
                                    {iconMap[item.icon_id] || <ShoppingBag size={32} />}
                                </div>

                                {/* Content */}
                                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-primary transition-colors">{item.name}</h3>

                                <div className="space-y-4 mb-8 flex-grow">
                                    <div className="border-l-2 border-red-500/50 pl-3">
                                        <p className="text-gray-500 text-sm font-medium">Core Value</p>
                                        <p className="text-gray-400 text-sm">Empowering your business with scalable tech.</p>
                                    </div>
                                    <div className="border-l-2 border-green-500/50 pl-3">
                                        <p className="text-gray-500 text-sm font-medium">Solution</p>
                                        <p className="text-gray-300 text-sm">{item.solution}</p>
                                    </div>
                                    <div className="bg-white/5 rounded-lg p-3">
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Price</p>
                                        <p className="text-gray-400 text-sm leading-snug">${item.price}</p>
                                    </div>
                                </div>

                                {/* CTA */}
                                <a href={item.button_link || "#contact"} className="w-full py-3 px-4 rounded-xl bg-white/5 hover:bg-primary text-white font-medium transition-all duration-300 flex items-center justify-center gap-2 group-hover:gap-3">
                                    {item.button_text || "Learn More"}
                                    <ArrowRight size={18} />
                                </a>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {isPreview ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex justify-center"
                    >
                        <a href="/products" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-zinc-900 border border-white/10 text-white font-bold hover:bg-primary hover:border-primary transition-all duration-300 group">
                            View All Products
                            <ArrowRight className="group-hover:translate-x-1 transition-transform duration-300" size={20} />
                        </a>
                    </motion.div>
                ) : (
                    /* Section Bottom CTA for Full Page */
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="bg-zinc-900/50 border border-white/10 rounded-3xl p-8 md:p-12 text-center max-w-4xl mx-auto backdrop-blur-sm"
                    >
                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
                            Not sure which solution fits your business?
                        </h3>
                        <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                            Get a comprehensive analysis of your current systems and discover how Flysol can accelerate your growth.
                        </p>
                        <button className="bg-primary hover:bg-primary/90 text-white font-bold py-4 px-8 rounded-full text-lg transition-all duration-300 shadow-[0_0_20px_-5px_var(--primary)] hover:shadow-[0_0_30px_-5px_var(--primary)]">
                            Get a Free Consultation
                        </button>
                    </motion.div>
                )}
            </div>

            {/* Background Effects */}
            <div className="hidden md:block absolute top-1/2 left-0 w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="hidden md:block absolute bottom-0 right-0 w-[500px] h-[500px] bg-secondary/10 blur-[120px] rounded-full translate-x-1/3 translate-y-1/3 pointer-events-none" />
        </section>
    );
};

export default SolutionsProducts;
