import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, User, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { fetchBlogs } from '../api/api';
import LoadingFallback from '../components/LoadingFallback';

const BlogDetailPage = () => {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [recentPosts, setRecentPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadBlogData = async () => {
            setLoading(true);
            try {
                const allBlogs = await fetchBlogs();
                const currentBlog = allBlogs.find(b => b.id.toString() === id);

                if (currentBlog) {
                    setBlog(currentBlog);
                    // Filter out current blog and take top 5 for sidebar
                    const otherBlogs = allBlogs
                        .filter(b => b.id.toString() !== id)
                        .slice(0, 5);
                    setRecentPosts(otherBlogs);
                }
            } catch (error) {
                console.error("Error fetching blog details:", error);
            } finally {
                setLoading(false);
            }
        };

        loadBlogData();
        // Scroll to top when id changes
        window.scrollTo(0, 0);
    }, [id]);

    if (loading) return <LoadingFallback />;

    if (!blog) {
        return (
            <div className="min-h-screen pt-32 pb-20 px-4 flex flex-col items-center justify-center text-center">
                <h2 className="text-3xl font-bold text-white mb-4">Blog Post Not Found</h2>
                <Link to="/blog" className="text-primary hover:underline">Back to Blog</Link>
            </div>
        );
    }

    const renderFormattedText = (text) => {
        if (!text) return "";

        // Split by our custom tags - similar to About component
        // Captures [tag]content[/tag] groups including the tags
        const parts = text.split(/(\[b\].*?\[\/b\]|\[i\].*?\[\/i\]|\[g\].*?\[\/g\])/g);

        return parts.map((part, index) => {
            if (part.startsWith('[b]') && part.endsWith('[/b]')) {
                return <strong key={index} className="font-bold text-white">{part.slice(3, -4)}</strong>;
            } else if (part.startsWith('[i]') && part.endsWith('[/i]')) {
                return <em key={index} className="italic">{part.slice(3, -4)}</em>;
            } else if (part.startsWith('[g]') && part.endsWith('[/g]')) {
                return (
                    <span key={index} className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400 font-bold">
                        {part.slice(3, -4)}
                    </span>
                );
            }
            return <span key={index}>{part}</span>;
        });
    };

    return (
        <main className="pt-24 pb-20 bg-black min-h-screen">
            <div className="container mx-auto px-4 md:px-8 lg:px-16">

                {/* Back Button */}
                <Link to="/blog" className="inline-flex items-center gap-2 text-gray-400 hover:text-primary transition-colors mb-8">
                    <ArrowLeft size={20} />
                    Back to Articles
                </Link>

                <div className="grid lg:grid-cols-3 gap-12">

                    {/* Main Content - 2/3 width */}
                    <div className="lg:col-span-2">
                        <motion.article
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                        >
                            {/* Header */}
                            <div className="mb-8">
                                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-4 font-medium uppercase tracking-wider">
                                    <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full">
                                        {blog.category || 'Insights'}
                                    </span>
                                    <div className="flex items-center gap-1">
                                        <Calendar size={16} className="text-primary" />
                                        {blog.date || new Date(blog.created_at).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock size={16} className="text-primary" />
                                        {blog.readTime || '5 min read'}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <User size={16} className="text-primary" />
                                        {blog.author || 'Flysol Team'}
                                    </div>
                                </div>
                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
                                    {renderFormattedText(blog.title)}
                                </h1>
                            </div>

                            {/* Featured Image */}
                            <div className="rounded-3xl overflow-hidden mb-10 border border-white/5 aspect-video relative group">
                                <div className="absolute inset-0 bg-primary/10 mix-blend-overlay z-10" />
                                {blog.image && blog.image.match(/\.(mp4|webm|ogg|mov)$|^https:\/\/res\.cloudinary\.com\/.*\/video\/upload\//i) ? (
                                    <video
                                        src={blog.image.startsWith('http') ? blog.image : blog.image}
                                        className="w-full h-full object-cover"
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                    />
                                ) : (
                                    <img
                                        src={blog.image ? (blog.image.startsWith('http') ? blog.image : blog.image) : `https://images.unsplash.com/photo-1510511459019-5dee997dd1db?auto=format&fit=crop&q=80`}
                                        alt={blog.title}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.src = "https://images.unsplash.com/photo-1510511459019-5dee997dd1db?auto=format&fit=crop&q=80";
                                        }}
                                    />
                                )}
                            </div>

                            {/* Article Content */}
                            <div className="prose prose-invert prose-lg max-w-none text-gray-300 leading-relaxed">
                                {blog.content ? (
                                    blog.content.split('\n').map((paragraph, idx) => (
                                        <p key={idx} className="mb-6">{renderFormattedText(paragraph)}</p>
                                    ))
                                ) : (
                                    <p>No content available.</p>
                                )}
                            </div>
                        </motion.article>
                    </div>

                    {/* Sidebar - 1/3 width */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 bg-zinc-900/50 backdrop-blur-md border border-white/5 rounded-3xl p-6 md:p-8 max-h-[85vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                            <h3 className="text-2xl font-bold text-white mb-6 border-b border-white/10 pb-4 sticky top-0 bg-zinc-900/95 backdrop-blur-xl z-10 -mx-2 px-2 py-1">
                                Recent Posts
                            </h3>
                            <div className="flex flex-col gap-6">
                                {recentPosts.map((post) => (
                                    <Link
                                        key={post.id}
                                        to={`/blog/${post.id}`}
                                        className="group flex gap-4 items-start hover:bg-white/5 p-2 rounded-xl transition-colors"
                                    >
                                        <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800">
                                            <img
                                                src={post.image ? (post.image.startsWith('http') ? post.image : post.image) : `https://images.unsplash.com/photo-1510511459019-5dee997dd1db?auto=format&fit=crop&q=80`}
                                                alt={post.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                onError={(e) => {
                                                    e.target.src = "https://images.unsplash.com/photo-1510511459019-5dee997dd1db?auto=format&fit=crop&q=80";
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <h4 className="text-white font-bold text-sm line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                                                {post.title}
                                            </h4>
                                            <span className="text-xs text-gray-500 flex items-center gap-1">
                                                <Calendar size={12} />
                                                {post.date || new Date(post.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            <div className="mt-8 pt-6 border-t border-white/10">
                                <Link to="/blog" className="inline-flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all text-sm uppercase tracking-wide">
                                    View All Articles
                                    <ArrowUpRight size={16} />
                                </Link>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </main>
    );
};

export default BlogDetailPage;
