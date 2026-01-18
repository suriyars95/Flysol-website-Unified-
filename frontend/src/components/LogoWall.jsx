import { motion } from 'framer-motion';

const logos = [
    { name: "React", img: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg" },
    { name: "Next.js", img: "https://assets.vercel.com/image/upload/v1662130559/nextjs/Icon_dark_background.png" },
    { name: "Tailwind", img: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Tailwind_CSS_Logo.svg" },
    { name: "Node.js", img: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Node.js_logo.svg" },
    { name: "TypeScript", img: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Typescript_logo_2020.svg" },
    { name: "Framer", img: "https://upload.wikimedia.org/wikipedia/commons/8/87/Framer_Logomark_Pink.svg" },
    // Duplicate for seamless loop
    { name: "React", img: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg" },
    { name: "Next.js", img: "https://assets.vercel.com/image/upload/v1662130559/nextjs/Icon_dark_background.png" },
    { name: "Tailwind", img: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Tailwind_CSS_Logo.svg" },
    { name: "Node.js", img: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Node.js_logo.svg" },
    { name: "TypeScript", img: "https://upload.wikimedia.org/wikipedia/commons/4/4c/Typescript_logo_2020.svg" },
    { name: "Framer", img: "https://upload.wikimedia.org/wikipedia/commons/8/87/Framer_Logomark_Pink.svg" },
];

const LogoWall = () => {
    return (
        <section className="py-10 bg-zinc-950 border-y border-white/5 overflow-hidden">
            <div className="flex items-center gap-16">
                <motion.div
                    initial={{ x: 0 }}
                    animate={{ x: "-50%" }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    className="flex items-center gap-16 shrink-0"
                >
                    {logos.map((logo, index) => (
                        <div key={index} className="flex items-center gap-2 group opacity-50 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 duration-300">
                            <img src={logo.img} alt={logo.name} className="h-8 w-auto md:h-10 object-contain" />
                            <span className="text-white font-bold text-lg hidden md:block">{logo.name}</span>
                        </div>
                    ))}
                    {logos.map((logo, index) => (
                        <div key={`dup-${index}`} className="flex items-center gap-2 group opacity-50 hover:opacity-100 transition-opacity grayscale hover:grayscale-0 duration-300">
                            <img src={logo.img} alt={logo.name} className="h-8 w-auto md:h-10 object-contain" />
                            <span className="text-white font-bold text-lg hidden md:block">{logo.name}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default LogoWall;
