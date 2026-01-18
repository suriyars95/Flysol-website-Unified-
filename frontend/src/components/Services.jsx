import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Monitor, Code, TrendingUp, Cpu, Server, Shield, ArrowUpRight,
    Layers, Briefcase, Newspaper, FileCode, Users, Phone, Settings,
    ShoppingBag, Workflow, LayoutDashboard, Receipt, LifeBuoy
} from 'lucide-react';
import { fetchServices } from '../api/api'; // Can remove if unused or leave for reference, better remove usage.

const iconMap = {
    Monitor: <Monitor size={32} />,
    Code: <Code size={32} />,
    TrendingUp: <TrendingUp size={32} />,
    Cpu: <Cpu size={32} />,
    Server: <Server size={32} />,
    Shield: <Shield size={32} />,
    Layers: <Layers size={32} />,
    Briefcase: <Briefcase size={32} />,
    Newspaper: <Newspaper size={32} />,
    FileCode: <FileCode size={32} />,
    Users: <Users size={32} />,
    Phone: <Phone size={32} />,
    Settings: <Settings size={32} />,
    ShoppingBag: <ShoppingBag size={32} />,
    Workflow: <Workflow size={32} />,
    LayoutDashboard: <LayoutDashboard size={32} />,
    Receipt: <Receipt size={32} />,
    LifeBuoy: <LifeBuoy size={32} />
};

// Static data removed to prioritize dynamic content from the database.
// To add new services, use the Admin Panel.

import LoadingFallback from './LoadingFallback';

const Services = ({ isPreview = false, services = [] }) => {
    // const [services, setServices] = useState([]); // Prop used instead
    // const [loading, setLoading] = useState(true); // Parent handles loading

    /* useEffect(() => {
        const getServices = async () => {
            const data = await fetchServices();
            if (data && data.length > 0) {
                setServices(data);
            }
            setLoading(false);
        };
        getServices();
    }, []); */

    /* if (loading) {
        return <LoadingFallback />;
    } */

    const displayedServices = isPreview
        ? (services.length > 0 ? services.slice(0, 6) : [])
        : services;

    return (
        <section id="services" className="py-24 bg-background relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[50vh] md:w-[1000px] md:h-[600px] bg-primary/5 rounded-full blur-[80px] md:blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                <div className="text-center mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 0.5, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-bold tracking-wider uppercase mb-6"
                    >
                        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                        Our Expertise
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl md:text-5xl lg:text-6xl font-bold text-text mb-6"
                    >
                        Comprehensive <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">IT Solutions</span>
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-gray-400 text-lg max-w-2xl mx-auto"
                    >
                        We combine technical expertise with business acumen to deliver solutions that drive real growth.
                    </motion.p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                    {displayedServices.map((service, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative rounded-3xl overflow-hidden"
                        >
                            {/* Running Light Effect (Conic Gradient) */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200%] h-[200%] bg-[conic-gradient(from_0deg,transparent_0_340deg,#8000FF_360deg)] group-hover:animate-[spin_4s_linear_infinite]" />
                            </div>

                            {/* Inner Card Background (Mask) */}
                            <div className="absolute inset-[1.5px] bg-zinc-900 rounded-[22px] z-0" />

                            {/* Card Content */}
                            <div className="relative z-10 p-8 h-full">
                                {/* Hover Gradient Background */}
                                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />

                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300 shadow-md group-hover:shadow-[0_0_30px_rgba(128,0,255,0.4)]">
                                            {iconMap[service.icon_id || service.icon] || <Layers size={32} />}
                                        </div>
                                        <ArrowUpRight className="text-gray-600 group-hover:text-primary transition-colors" />
                                    </div>

                                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:translate-x-1 transition-transform duration-300">
                                        {service.title}
                                    </h3>

                                    <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                                        {service.description}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {isPreview && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex justify-center"
                    >
                        <a href="/services" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-zinc-900 border border-white/10 text-white font-bold hover:bg-primary hover:border-primary transition-all duration-300 group">
                            View All Services
                            <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" size={20} />
                        </a>
                    </motion.div>
                )}
            </div>
        </section>
    );
};

export default Services;
