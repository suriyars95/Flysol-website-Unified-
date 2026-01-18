import { useRef, useEffect } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';

const stats = [
    { value: 10, suffix: "+", label: 'Years Experience' },
    { value: 200, suffix: "+", label: 'Projects Done' },
    { value: 50, suffix: "+", label: 'Happy Clients' },
    { value: 100, suffix: "%", label: 'Success Rate' },
];

const Counter = ({ value, suffix }) => {
    const ref = useRef(null);
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, { duration: 3000 });
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    useEffect(() => {
        if (isInView) {
            motionValue.set(value);
        }
    }, [isInView, value, motionValue]);

    useEffect(() => {
        springValue.on("change", (latest) => {
            if (ref.current) {
                ref.current.textContent = Math.floor(latest) + suffix;
            }
        });
    }, [springValue, suffix]);

    return <span ref={ref} />;
};

const Stats = () => {
    return (
        <section className="py-20 bg-zinc-950 relative border-y border-white/5">
            {/* Background Texture */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none mix-blend-overlay" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                    {stats.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.5 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, type: "spring", bounce: 0.4 }}
                            className="relative group p-6 rounded-2xl bg-zinc-900/50 backdrop-blur-sm border border-white/5 hover:border-primary/30 transition-colors text-center"
                        >
                            {/* Hover Glow */}
                            <div className="absolute inset-0 bg-primary/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />

                            <h3 className="text-4xl lg:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-2 font-display relative z-10">
                                <Counter value={stat.value} suffix={stat.suffix} />
                            </h3>
                            <p className="text-primary font-medium text-sm tracking-wider uppercase relative z-10">{stat.label}</p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Stats;
