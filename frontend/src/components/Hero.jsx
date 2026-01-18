import { useState, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowRight, Code, Cloud, Smartphone, Shield, Brain, Zap, ChevronUp, ChevronDown,
    Monitor, LayoutDashboard, Database, Smartphone as MobileIcon, ShieldAlert, Cpu
} from 'lucide-react';
import { fetchHomeContent } from '../api/api';

const iconMap = {
    Code: <Code size={32} className="text-blue-400" />,
    Cloud: <Cloud size={32} className="text-purple-400" />,
    Smartphone: <Smartphone size={32} className="text-green-400" />,
    Brain: <Brain size={32} className="text-amber-400" />,
    Shield: <Shield size={32} className="text-red-400" />,
    Monitor: <Monitor size={32} className="text-blue-400" />,
    LayoutDashboard: <LayoutDashboard size={32} className="text-purple-400" />,
    Database: <Database size={32} className="text-green-400" />,
    Cpu: <Cpu size={32} className="text-amber-400" />,
};

const imgMap = {
    web: 'card-web',
    cloud: 'card-cloud',
    mobile: 'card-mobile',
    ai: 'card-ai',
    security: 'card-security',
    default: 'card-web'
};

const colorMap = {
    web: "from-blue-500/50 to-cyan-500/20",
    cloud: "from-purple-500/20 to-pink-500/20",
    mobile: "from-green-500/20 to-emerald-500/20",
    ai: "from-amber-500/20 to-orange-500/20",
    security: "from-red-500/20 to-rose-500/20",
    default: "from-blue-500/50 to-cyan-500/20"
};

const OptimizedImage = ({ src, alt, className }) => {
    // If src is a URL or path containing '/', treat as standard image
    if (src.includes('/') || src.startsWith('http')) {
        return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" />;
    }

    // Otherwise, treat as optimized asset base name
    const baseName = src;

    return (
        <picture>
            <source srcSet={`/assets/optimized/${baseName}-640.avif`} type="image/avif" />
            <source srcSet={`/assets/optimized/${baseName}-640.webp`} type="image/webp" />
            <img
                src={`/assets/optimized/${baseName}-640.png`}
                alt={alt}
                className={className}
                loading="lazy"
                decoding="async"
            />
        </picture>
    );
};

const CardCarousel = ({ items = [] }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    // Process items if needed or assume items are already transformed
    // The parent passes raw data, so we might need to transform it here or in parent.
    // Let's assume parent passes RAW data (carouselData) and we transform it here OR parent transforms it.
    // The PROMPT Plan said "Pass data to child components". logic in `CardCarousel` transforms it.
    // Let's keep the transformation logic but use `items` instead of fetching.

    const [cards, setCards] = useState([]);

    useEffect(() => {
        if (items && items.length > 0) {
            const transformedData = items.map((card) => ({
                id: card.id,
                title: card.title,
                description: card.content,
                icon: iconMap[card.icon_id] || <Code size={32} className="text-blue-400" />,
                img: card.image || imgMap.default,
                color: colorMap[card.icon_id?.toLowerCase()] || colorMap.default,
            }));
            setCards(transformedData);
        }
    }, [items]);

    useEffect(() => {
        const handleResize = () => {

            setIsMobile(window.innerWidth < 768);
        };

        // Initial check
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const getCards = async () => {
            const data = await fetchHomeBlogs();
            // Transform data to match component expectation
            const transformedData = data.map((card) => ({
                id: card.id,
                title: card.title,
                description: card.content,
                icon: iconMap[card.icon_id] || <Code size={32} className="text-blue-400" />,
                img: card.image || imgMap.default,
                color: colorMap[card.icon_id?.toLowerCase()] || colorMap.default,
            }));
            setCards(transformedData);
            setLoading(false);
        };
        getCards();
    }, []);

    useEffect(() => {
        if (isPaused || cards.length === 0) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % cards.length);
        }, 3500);
        return () => clearInterval(interval);
    }, [isPaused, cards.length]);

    if (!cards || cards.length === 0) return null;

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % cards.length);
        setIsPaused(true);
    };

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
        setIsPaused(true);
    };

    // Helper to get card style based on view mode
    const getCardStyle = (i) => {
        const diff = (i - currentIndex + cards.length) % cards.length;

        if (isMobile) {
            // --- MOBILE: Horizontal Carousel Logic ---
            let offset = (i - currentIndex);
            const len = cards.length;
            if (offset > len / 2) offset -= len;
            if (offset < -len / 2) offset += len;

            // Only render nearby cards
            if (Math.abs(offset) > 2) return null;

            const isCenter = offset === 0;
            const xOffset = offset * 310; // Slightly tighter on mobile
            const scale = isCenter ? 1 : 0.9;
            const opacity = isCenter ? 1 : 0.5;
            const zIndex = isCenter ? 50 : 40 - Math.abs(offset);

            return {
                style: {
                    zIndex,
                    willChange: 'transform, opacity, filter',
                },
                animate: {
                    x: xOffset,
                    y: 0,
                    scale,
                    opacity,
                    filter: `blur(${isCenter ? '0px' : '2px'}) brightness(${isCenter ? 1 : 0.8})`, // Reduced blur for performance
                    rotateY: offset * -5,
                },
                // Mobile cards: added transform-gpu and will-change-transform
                className: `absolute w-[280px] h-[400px] rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-md flex flex-col justify-between shadow-2xl group cursor-pointer overflow-hidden select-none transform-gpu will-change-transform ${isCenter ? 'border-primary/50 shadow-[0_0_30px_rgba(59,130,246,0.2)]' : ''}`
            };

        } else {
            // --- DESKTOP/TABLET: Stacked Diagonal Logic ---

            // Active card (Front)
            if (diff === 0) {
                return {
                    style: { zIndex: 40, willChange: 'transform, opacity, filter' },
                    animate: {
                        x: 0,
                        y: 0,
                        scale: 1,
                        opacity: 1,
                        filter: 'blur(0px) brightness(1)',
                        rotate: 0,
                    },
                    className: `absolute w-[320px] h-[450px] rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl flex flex-col justify-between shadow-2xl group cursor-pointer hover:border-white/20 transition-colors duration-300 overflow-hidden select-none transform-gpu will-change-transform`
                };
            }

            // Stacked back cards (Visible 1st and 2nd behind)
            if (diff <= 2) {
                return {
                    style: { zIndex: 40 - diff * 10, willChange: 'transform, opacity, filter' },
                    animate: {
                        x: diff * 20,
                        y: diff * 20,
                        scale: 1 - (diff * 0.05),
                        opacity: 1 - (diff * 0.15),
                        filter: `blur(${diff * 2}px) brightness(${1 - diff * 0.1})`,
                        rotate: 0,
                    },
                    className: `absolute w-[320px] h-[450px] rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl flex flex-col justify-between shadow-2xl group cursor-pointer hover:border-white/20 transition-colors duration-300 overflow-hidden select-none transform-gpu will-change-transform`
                };
            }

            // Hidden/Exit state
            return {
                style: { zIndex: 0, willChange: 'transform, opacity, filter' },
                animate: {
                    x: 60,
                    y: 60,
                    scale: 0.9,
                    opacity: 0,
                    filter: 'blur(4px) brightness(0.5)',
                    rotate: 0,
                },
                className: `absolute w-[320px] h-[450px] rounded-2xl border border-white/10 bg-gradient-to-br from-gray-900/95 to-black/95 backdrop-blur-xl flex flex-col justify-between shadow-2xl group cursor-pointer hover:border-white/20 transition-colors duration-300 overflow-hidden select-none transform-gpu will-change-transform`
            };
        }
    };

    return (
        <div
            className="relative w-full h-[500px] md:h-[600px] flex items-center justify-center perspective-[1000px] overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <div className={`relative w-full h-full flex items-center justify-center ${!isMobile ? 'md:w-[320px] md:h-[450px]' : 'max-w-[1200px]'}`}>
                <AnimatePresence mode="popLayout">
                    {cards.map((card, i) => {
                        const cardConfig = getCardStyle(i);
                        if (!cardConfig) return null;

                        return (
                            <motion.div
                                key={card.id}
                                layout
                                initial={false}
                                animate={cardConfig.animate}
                                style={cardConfig.style}
                                transition={{
                                    duration: 0.8,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className={cardConfig.className}
                            >
                                {/* Background Image */}
                                <div className="absolute inset-0 z-0 opacity-60 group-hover:opacity-80 transition-opacity duration-500">
                                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black z-10" />
                                    <OptimizedImage
                                        src={card.img}
                                        alt={card.title}
                                        className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-700"
                                    />
                                </div>

                                {/* Gradient Blob */}
                                <div className={`absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br ${card.color} blur-[60px] rounded-full opacity-40 group-hover:opacity-80 transition-opacity duration-500 z-10`} />

                                <div className="relative z-20 p-8 h-full flex flex-col">
                                    <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center mb-6 backdrop-blur-md group-hover:scale-110 transition-transform duration-300">
                                        {card.icon}
                                    </div>

                                    <div className="mt-auto">
                                        <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-lg line-clamp-2">{card.title}</h3>
                                        <p className="text-gray-300 text-sm font-medium drop-shadow-md line-clamp-2">{card.description}</p>
                                    </div>
                                </div>

                                <div className="relative z-20 flex items-center justify-between p-8 pt-0 mt-4 border-t border-white/5">
                                    <span className="text-xs font-bold uppercase tracking-wider text-white/80 group-hover:text-primary transition-colors">Learn More</span>
                                    <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center bg-white/5 group-hover:bg-primary group-hover:border-primary transition-all">
                                        <ArrowRight size={14} className="text-white -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {/* Navigation Controls */}
            <div className={`absolute flex gap-3 z-50 items-center justify-center ${isMobile ? 'bottom-4 left-1/2 -translate-x-1/2 flex-row' : '-bottom-4 left-1/2 -translate-x-1/2 lg:flex-col lg:left-[calc(50%+250px)] lg:top-1/2 lg:-translate-y-1/2 lg:bottom-auto'}`}>
                <button
                    onClick={handlePrev}
                    className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-all hover:scale-110 active:scale-95 backdrop-blur-sm"
                >
                    <ChevronUp size={16} className={`${isMobile ? '-rotate-90' : '-rotate-90 lg:rotate-0'}`} />
                </button>

                <div className={`flex items-center gap-2 ${isMobile ? 'flex-row' : 'flex-row lg:flex-col px-3 lg:px-1.5 py-1.5 lg:py-3 bg-white/5 rounded-full border border-white/5 backdrop-blur-sm'}`}>
                    {cards.map((_, i) => (
                        <div
                            key={i}
                            className={`rounded-full transition-all duration-300 ${isMobile
                                ? (i === currentIndex ? 'w-6 h-1.5 bg-primary' : 'w-1.5 h-1.5 bg-white/20')
                                : (window.innerWidth > 1024
                                    ? (i === currentIndex ? 'h-6 w-1 bg-primary' : 'h-1.5 w-1.5 bg-white/50')
                                    : (i === currentIndex ? 'w-6 h-1 bg-primary' : 'w-1.5 h-1.5 bg-white/50')
                                )
                                }`}
                        />
                    ))}
                </div>

                <button
                    onClick={handleNext}
                    className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-all hover:scale-110 active:scale-95 backdrop-blur-sm"
                >
                    <ChevronDown size={16} className={`${isMobile ? '-rotate-90' : '-rotate-90 lg:rotate-0'}`} />
                </button>
            </div>
        </div>
    );
};

// Static fallback data
const staticHeroData = {
    badge_text: "Flysol Tech",
    title: "Your Digital Partner\nfor your Digital Growth.",
    description: "Flysol Tech is your trusted IT & digital partner, helping startups and enterprises build secure, scalable, and future-ready systems.",
    primary_cta_text: "Start your Project - Free",
    primary_cta_link: "#contact",
    secondary_cta_text: "Explore Services",
    secondary_cta_link: "#services"
};

const HeroBackground = memo(() => (
    <>
        {/* Background Gradients */}
        {/* Background Gradients */}
        <div className="hidden md:block absolute top-0 right-0 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 -z-10" />
        <div className="hidden md:block absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/2 -z-10" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
    </>
));

const Hero = ({ onStartProject, heroData, carouselData }) => {
    // Determine if mobile for layout purposes
    const [isMobile, setIsMobile] = useState(false);

    // Format text helper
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

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    // Use passed heroData directly or fallback (though Parent handles loading now)
    // if (!heroData) return null; // Parent handles loading

    // Animation variants

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3,
            },
        },
    };

    const item = {
        hidden: { y: 20, opacity: 0 },
        show: {
            y: 0,
            opacity: 1,
            transition: { type: "spring", stiffness: 50 }
        },
    };




    return (
        <section className="relative min-h-[90vh] lg:min-h-screen flex items-center pt-24 pb-16 lg:pt-32 lg:pb-0 bg-black overflow-hidden perspective-[1000px]">
            <HeroBackground />

            <div className="container mx-auto px-6 md:px-16 lg:px-24 relative z-10 h-full flex flex-col justify-center">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

                    {/* Left Column: Typgraphy */}
                    <div className="flex flex-col justify-center text-center lg:text-left items-center lg:items-start"
                        style={{ opacity: 0, animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards 0.2s' }}
                    >
                        <div
                            className="w-full flex flex-col items-center lg:items-start"
                        >
                            <div
                                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-primary text-[10px] md:text-xs font-bold tracking-wider uppercase mb-5 hover:bg-white/10 transition-colors cursor-default"
                            >
                                <span className="w-2 h-2 rounded-full bg-primary" />
                                {heroData.badge_text}
                            </div>

                            <h1
                                className="text-3xl sm:text-4xl md:text-5xl lg:text-[32px] xl:text-[56px] font-bold text-text leading-[1.1] mb-6 tracking-tight overflow-hidden whitespace-pre-line"
                            >
                                {renderFormattedText(heroData.title)}
                            </h1>

                            <p
                                className="text-gray-400 text-base md:text-lg lg:text-xl max-w-lg mb-8 leading-relaxed border-l-2 lg:border-l-2 border-primary/50 pl-6 lg:pl-6 text-left"
                            >
                                {renderFormattedText(heroData.description)}
                            </p>

                            <div
                                className="flex flex-wrap gap-4 md:gap-5 items-center justify-center lg:justify-start"
                            >
                                <a
                                    href={heroData.primary_cta_link}
                                    onClick={(e) => {
                                        if (heroData.primary_cta_link === '#contact') {
                                            e.preventDefault();
                                            onStartProject && onStartProject();
                                        }
                                    }}
                                    className="group relative bg-primary text-text px-6 md:px-7 py-3 md:py-3.5 rounded font-bold overflow-hidden transition-all hover:shadow-[0_0_40px_rgba(37,99,235,0.6)] inline-block text-sm md:text-base"
                                >
                                    <span className="relative z-10 flex items-center gap-2">
                                        {heroData.primary_cta_text}
                                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                    </span>
                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                </a>
                                <a href={heroData.secondary_cta_link} className="text-text text-sm md:text-base font-medium hover:text-primary transition-colors flex items-center gap-2 group">
                                    {heroData.secondary_cta_text}
                                    <ArrowRight size={18} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                                </a>
                            </div>


                            {/* Trust Indicator */}
                            <div
                                className="mt-10 flex flex-col sm:flex-row items-center gap-4"
                            >
                                <div className="flex -space-x-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-background bg-gray-700 overflow-hidden hover:-translate-y-2 transition-transform duration-300">
                                            <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-full h-full object-cover" />
                                        </div >
                                    ))}
                                </div >
                                <div className="text-center sm:text-left">
                                    <p className="text-[10px] md:text-xs text-gray-400 mb-1">“Trusted by startups, SMEs & growing enterprises”</p>
                                    <div className="flex items-center justify-center sm:justify-start gap-1 text-primary text-sm font-bold">
                                        <div className="flex text-primary">★★★★★</div>
                                        <span className="text-text ml-2">4.9</span>
                                    </div>
                                </div>
                            </div >
                        </div >
                    </div >

                    {/* Right Column: Stacked Card Carousel */}
                    {/* Right Column: Stacked Card Carousel */}
                    {/* Right Column: Stacked Card Carousel */}
                    <div className="flex justify-center items-center w-full mt-12 lg:mt-0 lg:h-full">
                        <CardCarousel items={carouselData} />
                    </div>
                </div>
            </div>
        </section >
    );
};

export default Hero;
