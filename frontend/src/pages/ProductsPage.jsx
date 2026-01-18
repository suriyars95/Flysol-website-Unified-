import { useState, useEffect } from 'react';
import SolutionsProducts from '../components/SolutionsProducts';
import { fetchProducts } from '../api/api';

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getProducts = async () => {
            try {
                const data = await fetchProducts();
                setProducts(data || []);
            } catch (error) {
                console.error("Error loading products:", error);
            } finally {
                setLoading(false);
            }
        };
        getProducts();
    }, []);

    return (
        <main className="pt-20">
            <SolutionsProducts isPreview={false} products={products} />
        </main>
    );
};

export default ProductsPage;
