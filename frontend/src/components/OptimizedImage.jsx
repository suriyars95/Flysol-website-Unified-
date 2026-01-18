
import React from 'react';

/**
 * OptimizedImage component automatically generates a picture tag with sources for AVIF and WebP.
 * 
 * @param {string} src - The base filename of the image (relative to public/assets/optimized, e.g., "my-image"). Do not include extension if possible, or it will be stripped.
 * @param {string} alt - Alt text for the image.
 * @param {string} className - CSS class for the img element.
 * @param {string} sizes - Sizes attribute for responsive images (default: 100vw).
 * @param {boolean} lazy - Whether to lazy load the image (default: true).
 */
const OptimizedImage = ({ src, alt, className, sizes = "100vw", lazy = true, ...props }) => {
    // Strip extension and path if provided, assume base filename is needed
    // This is a naive implementation assuming src matches the filename base used in optimization script.
    // If the user passes "path/to/image.jpg", we might need to handle it. 
    // For now, let's assume `src` is the path relative to `public/assets/optimized` WITHOUT extension, 
    // OR the full raw path and we try to find it. 
    // Let's go with: Input is the raw filename "image.jpg". We strip extension to get "image".

    const baseName = src.replace(/\.[^/.]+$/, "");
    const extension = src.split('.').pop() || 'jpg'; // Default fall back

    // Base path for optimized assets
    const basePath = "/assets/optimized";

    const widths = [320, 640, 1280];

    const generateSrcSet = (format) => {
        return widths
            .map(width => `${basePath}/${baseName}-${width}.${format} ${width}w`)
            .join(', ');
    };

    return (
        <picture>
            <source type="image/avif" srcSet={generateSrcSet('avif')} sizes={sizes} />
            <source type="image/webp" srcSet={generateSrcSet('webp')} sizes={sizes} />
            <img
                src={`${basePath}/${baseName}-1280.webp`} // Fallback to largest WebP or maybe original if we kept it? 
                // Actually, let's fallback to the 1280 webp as a safe bet for modern browsers, 
                // or we should probably have a jpeg fallback if we really care about ancient browsers.
                // But the requirements said "WebP as fallback".
                alt={alt}
                className={className}
                loading={lazy ? "lazy" : "eager"}
                decoding="async"
                {...props}
            />
        </picture>
    );
};

export default OptimizedImage;
