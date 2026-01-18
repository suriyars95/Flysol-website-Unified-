const API_BASE_URL = '/backend-api';

console.log('API_BASE_URL configured as:', API_BASE_URL);

export const fetchServices = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching services from: ${API_BASE_URL}/get-services.php`);
        const response = await fetch(`${API_BASE_URL}/get-services.php?t=${new Date().getTime()}`);

        const rawText = await response.text();
        console.log('Raw response from get-services.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for services:', e);
            return [];
        }
    } catch (error) {
        console.error('Error fetching services:', error);
        return [];
    }
};

export const fetchProducts = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching products from: ${API_BASE_URL}/get-products.php`);
        const response = await fetch(`${API_BASE_URL}/get-products.php`);

        const rawText = await response.text();
        console.log('Raw response from get-products.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for products:', e);
            return [];
        }
    } catch (error) {
        console.error('Error fetching products:', error);
        return [];
    }
};

export const fetchHomeContent = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching home content from: ${API_BASE_URL}/get-home.php`);
        const response = await fetch(`${API_BASE_URL}/get-home.php`);

        const rawText = await response.text();
        console.log('Raw response from get-home.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for home content:', e);
            return [];
        }
    } catch (error) {
        console.error('Error fetching home content:', error);
        return [];
    }
};

export const fetchHomeHero = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching home hero from: ${API_BASE_URL}/get-home-hero.php`);
        const response = await fetch(`${API_BASE_URL}/get-home-hero.php`);

        const rawText = await response.text();
        console.log('Raw response from get-home-hero.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for home hero:', e);
            return null;
        }
    } catch (error) {
        console.error('Error fetching home hero:', error);
        return null;
    }
};

export const fetchHomeBlogs = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching home blog highlights from: ${API_BASE_URL}/get-home-blogs.php`);
        const response = await fetch(`${API_BASE_URL}/get-home-blogs.php`);

        const rawText = await response.text();
        console.log('Raw response from get-home-blogs.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for home blogs:', e);
            return [];
        }
    } catch (error) {
        console.error('Error fetching home blogs:', error);
        return [];
    }
};

export const fetchBlogs = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching blogs from: ${API_BASE_URL}/get-blogs.php`);
        const response = await fetch(`${API_BASE_URL}/get-blogs.php`);

        const rawText = await response.text();
        console.log('Raw response from get-blogs.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for blogs:', e);
            return [];
        }
    } catch (error) {
        console.error('Error fetching blogs:', error);
        return [];
    }
};

export const fetchCaseStudies = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching case studies from: ${API_BASE_URL}/get-case-studies-unified.php`);
        const response = await fetch(`${API_BASE_URL}/get-case-studies-unified.php`);

        const rawText = await response.text();
        console.log('Raw response from get-case-studies-unified.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for case studies:', e);
            return [];
        }
    } catch (error) {
        console.error('Error fetching case studies:', error);
        return [];
    }
};

export const submitForm = async (formData) => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Submitting form to: ${API_BASE_URL}/submit-form.php`, formData);
        const response = await fetch(`${API_BASE_URL}/submit-form.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData),
        });

        const rawText = await response.text();
        console.log('Raw response from submit-form.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for form submission:', e);
            return { message: 'Submission failed (invalid response).', status: 'error' };
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        return { message: 'Submission failed.', status: 'error' };
    }
};

export const fetchHomeAbout = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching home about from: ${API_BASE_URL}/get-about.php`);
        const response = await fetch(`${API_BASE_URL}/get-about.php`);

        const rawText = await response.text();
        console.log('Raw response from get-about.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for home about:', e);
            return null;
        }
    } catch (error) {
        console.error('Error fetching home about:', error);
        return null;
    }
};

export const fetchWhyFlysol = async () => {
    try {
        console.log("API_BASE_URL =", API_BASE_URL)
        console.log(`Fetching why flysol from: ${API_BASE_URL}/get-why-flysol.php`);
        const response = await fetch(`${API_BASE_URL}/get-why-flysol.php`);

        const rawText = await response.text();
        console.log('Raw response from get-why-flysol.php:', rawText);

        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        try {
            return JSON.parse(rawText);
        } catch (e) {
            console.error('Failed to parse JSON for why flysol:', e);
            return null;
        }
    } catch (error) {
        console.error('Error fetching why flysol:', error);
        return null;
    }
};


