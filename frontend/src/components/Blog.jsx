import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, Clock, User } from 'lucide-react';
import { fetchBlogs } from '../api/api'; // Remove or comment

// Static posts removed. Blogs are now fetched dynamically from the database.

const Blog = ({ isPreview = false, blogs = [] }) => {
    // const [blogs, setBlogs] = useState([]);
    // const [loading, setLoading] = useState(true);

    /* useEffect(() => {
        const getBlogs = async () => {
            const data = await fetchBlogs();
            setBlogs(data);
            setLoading(false);
        };
        getBlogs();
    }, []); */

    const displayedPosts = isPreview
        ? (blogs.length > 0 ? blogs.slice(0, 3) : [])
        : blogs;

    return (
        <section id="news" className="py-24 bg-zinc-950 relative overflow-hidden">
            <div className="hidden md:block absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none -translate-y-1/2 translate-x-1/2" />

            <div className="container mx-auto px-8 md:px-16 lg:px-24 relative z-10">
                <div className="flex flex-col items-center justify-center text-center mb-16 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex flex-col items-center"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold tracking-wider uppercase mb-4">
                            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            Latest Insights
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-white">Think <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Forward</span></h2>
                    </motion.div>

                    {/* View All logic has moved to bottom, but we can keep the top one if isPreview is false or just remove top one to focus on bottom?
                        User said: "followed by a prominent 'View All Services' button... same pattern... for Blog... display only the latest three articles with a 'View All Articles' button".
                        "Each 'View More' button should be visually consistent, strategically placed at the BOTTOM of its respective section".
                        So I should REMOVE the top button and place it at the bottom for consistency.
                    */}
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {displayedPosts.map((post, index) => (
                        <motion.article
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative bg-zinc-900 border border-white/5 rounded-3xl overflow-hidden hover:border-primary/50 transition-colors duration-500 h-full flex flex-col"
                        >
                            <Link to={`/blog/${post.id}`} className="block h-full">
                                {/* Image Container */}
                                <div className="h-64 overflow-hidden relative">
                                    <div className="absolute inset-0 bg-primary/20 mix-blend-overlay z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    {post.image && post.image.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i) ? (
                                        <video
                                            src={post.image.startsWith('http') ? post.image : post.image}
                                            className="w-full h-full object-cover"
                                            autoPlay
                                            muted
                                            loop
                                            playsInline
                                        />
                                    ) : (
                                        <img
                                            src={post.image ? (post.image.startsWith('http') ? post.image : post.image) : `https://images.unsplash.com/photo-1510511459019-5dee997dd1db?auto=format&fit=crop&q=80`}
                                            alt={post.title}
                                            onError={(e) => {
                                                e.target.src = "https://images.unsplash.com/photo-1510511459019-5dee997dd1db?auto=format&fit=crop&q=80";
                                            }}
                                            className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                        />
                                    )}
                                    <div className="absolute top-4 left-4 z-20">
                                        <span className="px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-xs font-bold text-white uppercase tracking-wider">
                                            {post.category || 'Article'}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-8 flex flex-col flex-grow">
                                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4 font-medium uppercase tracking-wider">
                                        <div className="flex items-center gap-1">
                                            <Calendar size={14} className="text-primary" />
                                            {post.date || new Date(post.created_at).toLocaleDateString() || 'Recently'}
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock size={14} className="text-primary" />
                                            {post.readTime || '5 min read'}
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors leading-tight line-clamp-2" title={post.title}>
                                        {post.title}
                                    </h3>

                                    <p className="text-gray-400 text-sm mb-6 line-clamp-2 leading-relaxed flex-grow">
                                        {post.content ? post.content.substring(0, 100) + "..." : "Dive into our latest thoughts on technology and innovation."}
                                    </p>

                                    <div className="flex items-center justify-between border-t border-white/5 pt-6 mt-auto">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white">
                                                <User size={14} />
                                            </div>
                                            <span className="text-sm text-gray-400 font-medium">{post.author || 'Flysol Team'}</span>
                                        </div>
                                        <span className="p-2 rounded-full bg-white/5 text-white group-hover:bg-primary group-hover:text-white transition-colors">
                                            <ArrowUpRight size={18} />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </motion.article>
                    ))}
                </div>

                {isPreview && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="flex justify-center mt-12"
                    >
                        <a href="/blog" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-zinc-900 border border-white/10 text-white font-bold hover:bg-primary hover:border-primary transition-all duration-300 group">
                            View All Articles
                            <ArrowUpRight className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" size={20} />
                        </a>
                    </motion.div>
                )}
            </div>
        </section>
    );
};

export default Blog;
