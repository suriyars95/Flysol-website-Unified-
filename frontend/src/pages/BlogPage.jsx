import { useState, useEffect } from 'react';
import Blog from '../components/Blog';
import { fetchBlogs } from '../api/api';

const BlogPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getBlogs = async () => {
            try {
                const data = await fetchBlogs();
                setBlogs(data || []);
            } catch (error) {
                console.error("Error loading blogs:", error);
            } finally {
                setLoading(false);
            }
        };
        getBlogs();
    }, []);

    return (
        <main className="pt-20">
            <Blog blogs={blogs} />
        </main>
    );
};

export default BlogPage;
