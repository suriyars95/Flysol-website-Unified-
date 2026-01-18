import { Facebook, Twitter, Linkedin, Instagram, ArrowRight, Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-black text-white pt-20 pb-10 border-t border-white/10 relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80vw] h-[40vh] md:w-[1000px] md:h-[400px] bg-primary/10 rounded-full blur-[80px] md:blur-[120px] pointer-events-none" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-3 mb-6">
                            <picture>
                                <source srcSet="/assets/optimized/logo-320.avif" type="image/avif" />
                                <source srcSet="/assets/optimized/logo-320.webp" type="image/webp" />
                                <img
                                    src="/assets/optimized/logo-320.png"
                                    alt="Flysol"
                                    className="w-10 h-10 object-contain"
                                    loading="lazy"
                                />
                            </picture>
                            <span className="text-2xl font-bold tracking-tight">Flysol Technology</span>
                        </div>
                        <p className="text-gray-400 mb-8 leading-relaxed text-sm">
                            Empowering businesses with future-ready digital solutions. We turn complex challenges into elegant software.
                        </p>
                        <div className="flex gap-3">
                            {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:bg-primary hover:border-primary hover:text-white hover:scale-110 transition-all duration-300">
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-bold mb-6 text-white inline-block relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-1 after:bg-primary after:rounded-full">
                            Company
                        </h4>
                        <ul className="space-y-4">
                            {['About Us', 'Our Services', 'Case Studies', 'Blog', 'Careers'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-gray-400 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                                        <span className="w-1.5 h-1.5 rounded-full bg-primary/0 group-hover:bg-primary transition-colors" />
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Services */}
                    <div>
                        <h4 className="text-lg font-bold mb-6 text-white inline-block relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-8 after:h-1 after:bg-accent after:rounded-full">
                            Services
                        </h4>
                        <ul className="space-y-4">
                            {['Web Development', 'Custom Software', 'Cloud Solutions', 'Cyber Security', 'Digital Growth'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="text-gray-400 hover:text-primary transition-colors text-sm flex items-center gap-2 group">
                                        <span className="w-1.5 h-1.5 rounded-full bg-accent/0 group-hover:bg-accent transition-colors" />
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div className="lg:col-span-1">
                        <h4 className="text-lg font-bold mb-6 text-white">Stay Updated</h4>
                        <p className="text-gray-400 text-sm mb-4">
                            Subscribe to our newsletter for the latest tech trends and company updates.
                        </p>
                        <div className="relative">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-white focus:outline-none focus:border-primary/50 transition-colors placeholder:text-gray-600"
                            />
                            <button className="absolute right-1 top-1 w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white hover:bg-accent transition-colors shadow-lg shadow-primary/25">
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-600 text-sm">
                        © {new Date().getFullYear()} Flysol Tech. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span>Made in India</span>
                        <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" />
                        <span>Made for the future</span>
                    </div>
                    <div className="flex gap-6 text-sm text-gray-500 font-medium">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
