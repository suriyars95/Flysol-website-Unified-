import { useState, useEffect } from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import WhyChooseUs from '../components/WhyChooseUs';
import SolutionsProducts from '../components/SolutionsProducts';
import DemoWorks from '../components/DemoWorks';
import Stats from '../components/Stats';
import Blog from '../components/Blog';
import Contact from '../components/Contact';
import CTA from '../components/CTA';
import AppointmentModal from '../components/AppointmentModal';
import LoadingFallback from '../components/LoadingFallback';
import {
    fetchHomeHero,
    fetchHomeBlogs,
    fetchServices,
    fetchProducts,
    fetchBlogs
} from '../api/api';

const Home = () => {
    const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({
        heroData: null,
        carouselData: [],
        services: [],
        products: [],
        blogs: []
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [heroData, carouselData, services, products, blogs] = await Promise.all([
                    fetchHomeHero(),
                    fetchHomeBlogs(),
                    fetchServices(),
                    fetchProducts(),
                    fetchBlogs()
                ]);

                setData({
                    heroData,
                    carouselData,
                    services,
                    products,
                    blogs
                });
            } catch (error) {
                console.error("Failed to load home data", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    if (loading) {
        return <LoadingFallback />;
    }

    return (
        <main>
            <Hero
                onStartProject={() => setIsAppointmentOpen(true)}
                heroData={data.heroData}
                carouselData={data.carouselData}
            />
            <Services isPreview={true} services={data.services} />
            <About />
            <WhyChooseUs />
            <SolutionsProducts isPreview={true} products={data.products} />
            <DemoWorks isPreview={true} />
            <Stats />
            <Blog isPreview={true} blogs={data.blogs} />
            <CTA onStartProject={() => setIsAppointmentOpen(true)} />
            <Contact />

            <AppointmentModal
                isOpen={isAppointmentOpen}
                onClose={() => setIsAppointmentOpen(false)}
            />
        </main>
    );
};

export default Home;
