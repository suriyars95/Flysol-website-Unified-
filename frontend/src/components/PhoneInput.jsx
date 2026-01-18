import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const countryCodes = [
    // Priority: India
    { code: '+91', country: 'India', flag: '🇮🇳' },

    // East Asian
    { code: '+86', country: 'China', flag: '🇨🇳' },
    { code: '+81', country: 'Japan', flag: '🇯🇵' },
    { code: '+82', country: 'South Korea', flag: '🇰🇷' },
    { code: '+886', country: 'Taiwan', flag: '🇹🇼' },
    { code: '+852', country: 'Hong Kong', flag: '🇭🇰' },
    { code: '+65', country: 'Singapore', flag: '🇸🇬' },

    // European
    { code: '+44', country: 'United Kingdom', flag: '🇬🇧' },
    { code: '+49', country: 'Germany', flag: '🇩🇪' },
    { code: '+33', country: 'France', flag: '🇫🇷' },
    { code: '+39', country: 'Italy', flag: '🇮🇹' },
    { code: '+34', country: 'Spain', flag: '🇪🇸' },
    { code: '+31', country: 'Netherlands', flag: '🇳🇱' },
    { code: '+41', country: 'Switzerland', flag: '🇨🇭' },
    { code: '+46', country: 'Sweden', flag: '🇸🇪' },
    { code: '+47', country: 'Norway', flag: '🇳🇴' },

    // North America
    { code: '+1', country: 'USA', flag: '🇺🇸' },
    { code: '+1', country: 'Canada', flag: '🇨🇦' },

    // Russia
    { code: '+7', country: 'Russia', flag: '🇷🇺' },

    // Middle East
    { code: '+971', country: 'UAE', flag: '🇦🇪' },
    { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
    { code: '+974', country: 'Qatar', flag: '🇶🇦' },
    { code: '+965', country: 'Kuwait', flag: '🇰🇼' },
    { code: '+968', country: 'Oman', flag: '🇴🇲' },
    { code: '+973', country: 'Bahrain', flag: '🇧🇭' },
    { code: '+90', country: 'Turkey', flag: '🇹🇷' },

    // Others
    { code: '+61', country: 'Australia', flag: '🇦🇺' },
    { code: '+64', country: 'New Zealand', flag: '🇳🇿' },
    { code: '+27', country: 'South Africa', flag: '🇿🇦' },
    { code: '+55', country: 'Brazil', flag: '🇧🇷' },
];

const PhoneInput = ({ value, onChange, placeholder = "Phone Number", required = false }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [selectedCountry, setSelectedCountry] = useState(countryCodes[0]); // Default India
    const dropdownRef = useRef(null);

    // Parse incoming value if it has a prefix
    useEffect(() => {
        if (value && value.includes(' ')) {
            const parts = value.split(' ');
            const prefix = parts[0];
            const country = countryCodes.find(c => c.code === prefix);
            if (country) {
                setSelectedCountry(country);
            }
        }
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const filteredCountries = countryCodes.filter(c =>
        c.country.toLowerCase().includes(search.toLowerCase()) ||
        c.code.includes(search)
    );

    const handlePhoneChange = (e) => {
        const number = e.target.value.replace(/[^\d]/g, '');
        onChange(`${selectedCountry.code} ${number}`);
    };

    const getDisplayNumber = () => {
        if (!value) return '';
        if (value.includes(' ')) {
            return value.split(' ')[1] || '';
        }
        return value;
    };

    return (
        <div className="space-y-2 relative" ref={dropdownRef}>
            <label className="text-sm font-medium text-gray-400 ml-1">Phone Number</label>
            <div className="flex gap-2">
                {/* Country Selector */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setIsOpen(!isOpen)}
                        className="h-full px-4 bg-black/40 border border-white/10 rounded-xl text-white flex items-center gap-2 hover:border-primary/50 transition-all min-w-[110px]"
                    >
                        <span className="text-xl">{selectedCountry.flag}</span>
                        <span className="text-sm font-medium">{selectedCountry.code}</span>
                        <ChevronDown size={14} className={`text-gray-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute top-full left-0 mt-2 w-72 bg-zinc-900 border border-white/10 rounded-2xl shadow-2xl z-[110] overflow-hidden backdrop-blur-xl"
                            >
                                <div className="p-3 border-b border-white/5">
                                    <div className="relative">
                                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search country..."
                                            className="w-full bg-black/40 border border-white/5 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    </div>
                                </div>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                    {filteredCountries.map((c, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => {
                                                setSelectedCountry(c);
                                                setIsOpen(false);
                                                const currentNumber = getDisplayNumber();
                                                onChange(`${c.code} ${currentNumber}`);
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-left transition-colors"
                                        >
                                            <span className="text-xl">{c.flag}</span>
                                            <span className="text-sm text-white flex-1">{c.country}</span>
                                            <span className="text-xs text-gray-500 font-medium">{c.code}</span>
                                        </button>
                                    ))}
                                    {filteredCountries.length === 0 && (
                                        <div className="p-4 text-center text-xs text-gray-500">No country found</div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Number Input */}
                <input
                    type="tel"
                    value={getDisplayNumber()}
                    onChange={handlePhoneChange}
                    required={required}
                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-gray-600 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all font-medium"
                    placeholder={placeholder}
                />
            </div>
        </div>
    );
};

export default PhoneInput;
