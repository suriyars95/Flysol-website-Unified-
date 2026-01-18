import { motion } from 'framer-motion';
import { Smartphone, Zap, Shield, Globe, BarChart, Layers } from 'lucide-react';

const features = [
    {
        icon: <Smartphone size={32} />,
        title: 'Mobile Applications',
        description: 'We build responsive and native mobile apps that run smoothly on all devices.',
    },
    {
        icon: <Zap size={32} />,
        title: 'Fast Performance',
        description: 'Optimized code ensures your website loads instantly and performs at peak efficiency.',
    },
    {
        icon: <Shield size={32} />,
        title: 'Secure System',
        description: 'Top-notch security protocols to keep your data and your users safe from threats.',
    },
    {
        icon: <Globe size={32} />,
        title: 'Global Reach',
        description: 'Expand your business worldwide with our localized and scalable solutions.',
    },
    {
        icon: <BarChart size={32} />,
        title: 'Analytics Integration',
        description: 'Track your growth with built-in analytics dashboards and reporting tools.',
    },
    {
        icon: <Layers size={32} />,
        title: 'Modern Design',
        description: 'Clean, aesthetic, and user-friendly interface designs that engage users.',
    },
];

const Features = () => {
    return (
        <section id="features" className="py-20 bg-zinc-950">
            <div className="container mx-auto px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-primary font-bold text-sm tracking-widest uppercase mb-2 block">Our Features</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                        Powerful Features To <span className="text-primary">Boost</span> Your Business
                    </h2>
                    <p className="text-gray-400 text-lg">
                        We provide all the tools you need to succeed online. Discover what makes us different.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className="bg-black p-8 rounded-2xl shadow-sm hover:shadow-[0_0_20px_rgba(37,99,235,0.15)] transition-all duration-300 border border-white/5 group"
                        >
                            <div className="w-16 h-16 rounded-xl bg-blue-900/20 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                            <p className="text-gray-400 leading-relaxed">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
