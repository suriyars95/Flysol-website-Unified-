import { useState, useEffect } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const Navbar = ({ isCursorActive, toggleCursor }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: 'Home', href: '/' },
        { name: 'Services', href: '/services' },
        { name: 'Products', href: '/products' },
        { name: 'About', href: '/about' },
        { name: 'Blog', href: '/blog' },
        { name: 'Contact', href: '/contact' },
    ];

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${isScrolled ? 'bg-background/90 backdrop-blur-xl py-2 md:py-3 border-b border-white/10 shadow-lg' : 'bg-transparent py-3 md:py-5'
                }`}
        >
            <div className="container mx-auto px-4 md:px-16 lg:px-24 flex items-center justify-between">
                {/* Logo */}
                <Link to="/">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-2 md:gap-3 group cursor-pointer"
                    >
                        <picture>
                            <source srcSet="/assets/optimized/logo-320.avif" type="image/avif" />
                            <source srcSet="/assets/optimized/logo-320.webp" type="image/webp" />
                            <img
                                src="/assets/optimized/logo-320.png"
                                alt="Flysol"
                                className="w-10 h-10 md:w-14 md:h-14 object-contain group-hover:scale-105 transition-transform duration-300"
                            />
                        </picture>
                        <span className="text-xl md:text-2xl font-bold text-text tracking-tight group-hover:text-primary transition-colors duration-300">Flysol Technology</span>
                    </motion.div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-6 lg:gap-10">
                    {navLinks.map((link, i) => (
                        <Link
                            key={link.name}
                            to={link.href}
                            className="relative text-gray-300 hover:text-white font-medium transition-colors text-sm uppercase tracking-widest group"
                        >
                            <motion.span
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="inline-block"
                            >
                                {link.name}
                            </motion.span>
                            <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full box-border" />
                        </Link>
                    ))}
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <motion.button
                        onClick={toggleCursor}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className={`p-3 rounded-full border transition-all ${isCursorActive ? 'bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(128,0,255,0.3)]' : 'bg-transparent border-white/10 text-gray-400 hover:text-white'}`}
                        aria-label="Toggle Cursor Effect"
                    >
                        <Sparkles size={20} className={isCursorActive ? "fill-primary/20" : ""} />
                    </motion.button>

                    <a
                        href="https://wa.me/918838969137"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="bg-primary text-white px-8 py-3 rounded-md font-bold shadow-[0_0_20px_rgba(37,99,235,0.4)] hover:shadow-[0_0_30px_rgba(37,99,235,0.6)] transition-shadow border border-white/10"
                        >
                            Get in Touch
                        </motion.button>
                    </a>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-white focus:outline-none p-2 relative z-[60]"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    <Menu size={24} />
                </button>
            </div>

            {/* Mobile Menu Side Drawer */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] md:hidden"
                            onClick={() => setIsMobileMenuOpen(false)}
                        />

                        {/* Drawer */}
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed top-0 right-0 bottom-0 w-[280px] bg-background/95 backdrop-blur-xl border-l border-white/10 z-[60] md:hidden shadow-2xl flex flex-col"
                        >
                            <div className="flex items-center justify-between p-6 border-b border-white/5">
                                <span className="text-lg font-bold text-white">Menu</span>
                                <button
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="flex flex-col p-6 gap-2 overflow-y-auto">
                                {navLinks.map((link, i) => (
                                    <Link
                                        key={link.name}
                                        to={link.href}
                                        className="text-lg font-medium text-gray-300 hover:text-primary hover:bg-white/5 px-4 py-3 rounded-lg transition-all"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <motion.span
                                            initial={{ x: 20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            transition={{ delay: i * 0.05 }}
                                        >
                                            {link.name}
                                        </motion.span>
                                    </Link>
                                ))}

                                <div className="mt-6 pt-6 border-t border-white/5">
                                    <a
                                        href="https://wa.me/918838969137"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        <motion.button
                                            initial={{ y: 20, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ delay: 0.2 }}
                                            className="bg-primary text-white px-6 py-3 rounded-xl font-bold text-center shadow-lg w-full hover:shadow-primary/30 transition-shadow"
                                        >
                                            Get in Touch
                                        </motion.button>
                                    </a>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
