import { useState, useEffect } from 'react';
import Services from '../components/Services';
import { fetchServices } from '../api/api';

const ServicesPage = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getServices = async () => {
            try {
                const data = await fetchServices();
                setServices(data || []);
            } catch (error) {
                console.error("Error loading services:", error);
            } finally {
                setLoading(false);
            }
        };
        getServices();
    }, []);

    return (
        <main className="pt-20">
            <Services services={services} />
        </main>
    );
};

export default ServicesPage;
