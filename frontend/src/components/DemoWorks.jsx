import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { fetchCaseStudies } from '../api/api';

const staticProjects = [
    {
        id: 1,
        title: "E-Commerce AI Platform",
        category: "Web Application",
        image: "https://images.unsplash.com/photo-1661956602116-aa6865609028?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        id: 2,
        title: "Fintech Data Dashboard",
        category: "Dashboard UI",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        id: 3,
        title: "MediCare Mobile App",
        category: "Mobile Development",
        image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        id: 4,
        title: "Luxury Real Estate",
        category: "Web Design",
        image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        id: 5,
        title: "CyberSecurity Hub",
        category: "Enterprise System",
        image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    },
    {
        id: 6,
        title: "Creative Portfolio",
        category: "Brand Identity",
        image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    }
];

const DemoWorks = ({ isPreview = false }) => {
    const [caseStudies, setCaseStudies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getCaseStudies = async () => {
            const data = await fetchCaseStudies();
            setCaseStudies(data);
            setLoading(false);
        };
        getCaseStudies();
    }, []);
    const scrollContainerRef = useRef(null);

    const scroll = (direction) => {
        const container = scrollContainerRef.current;
        if (container) {
            const scrollAmount = 400; // Adjust scroll distance
            const targetScroll = container.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
            container.scrollTo({
                left: targetScroll,
                behavior: 'smooth'
            });
        }
    };

    // For preview, we might want to just show a grid or keep the slider but limit it?
    // User asked to "showcase a limited set" and "View All". 
    // Existing is a slider. Let's keep slider for full experience, or maybe grid for preview?
    // User said "showcase a limited set".
    // Let's use the slider but maybe limit the items if isPreview?
    // Actually, converting to a Grid for limited view might be cleaner if "limited set" implies 3-4 items.
    // But modifying the whole layout from Slider to Grid is risky if not asked.
    // I'll keep the slider but limit data to 4 items and add the button after it.

    const displayedProjects = isPreview
        ? (caseStudies.length > 0 ? caseStudies.slice(0, 6) : staticProjects.slice(0, 6))
        : (caseStudies.length > 0 ? caseStudies : staticProjects);

    return (
        <section className="py-24 bg-black relative overflow-hidden">
            {/* Background Elements */}
            <div className="hidden md:block absolute top-1/2 left-0 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 opacity-30" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wider uppercase mb-4">
                            Sample Demo Works
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white max-w-xl">
                            Explore Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Recent Projects</span>
                        </h2>
                    </motion.div>

                    {/* Navigation Buttons for Slider */}
                    {!isPreview && (
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="flex gap-4"
                        >
                            <button
                                onClick={() => scroll('left')}
                                className="p-4 rounded-full border border-white/10 hover:bg-white/10 hover:border-primary/50 text-white transition-all duration-300 group"
                                aria-label="Scroll Left"
                            >
                                <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={() => scroll('right')}
                                className="p-4 rounded-full border border-white/10 hover:bg-primary hover:border-primary text-white transition-all duration-300 group shadow-[0_0_20px_rgba(0,0,0,0)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)]"
                                aria-label="Scroll Right"
                            >
                                <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </motion.div>
                    )}
                </div>

                {/* Slider (or Grid for preview?) - Let's keep slider for consistency but limit items */}
                <div
                    ref={scrollContainerRef}
                    className="flex gap-6 overflow-x-auto pb-12 snap-x snap-mandatory scrollbar-hide -mx-6 px-6"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {displayedProjects.map((project, index) => (
                        <motion.div
                            key={project.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="min-w-[85vw] md:min-w-[450px] lg:min-w-[500px] snap-center group relative cursor-pointer"
                        >
                            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] mb-6 border border-white/10 group-hover:border-primary/50 transition-colors duration-500">
                                {project.image && project.image.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i) ? (
                                    <video
                                        src={project.image.startsWith('http') ? project.image : `http://localhost/flysol-backend/public${project.image}`}
                                        className="w-full h-full object-cover"
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                    />
                                ) : (
                                    <img
                                        src={project.image ? (project.image.startsWith('http') ? project.image : `http://localhost/flysol-backend/public${project.image}`) : `https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80`}
                                        alt={project.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
                                        }}
                                    />
                                )}
                                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />

                                {/* Hover Overlay Icon */}
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="w-16 h-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center shadow-lg transform scale-50 group-hover:scale-100 transition-transform duration-300">
                                        <ExternalLink className="text-white" size={28} />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="text-primary text-sm font-bold uppercase tracking-wider">
                                    {project.description || project.category || "Case Study"}
                                </div>
                                <h3 className="text-2xl font-bold text-white group-hover:text-primary transition-colors duration-300">
                                    {project.title}
                                </h3>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {isPreview && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex justify-center mt-4"
                    >
                        <a href="/projects" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-zinc-900 border border-white/10 text-white font-bold hover:bg-primary hover:border-primary transition-all duration-300 group">
                            View All Case Studies
                            <ArrowRight className="group-hover:translate-x-1 transition-transform duration-300" size={20} />
                        </a>
                    </motion.div>
                )}
            </div>
        </section>
    );
};

export default DemoWorks;
