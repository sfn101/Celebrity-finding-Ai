import React, { createContext, useContext, useState, useEffect } from 'react';
import { Moon, Sun, Search, ArrowLeft, Instagram, Twitter, Facebook, ExternalLink } from 'lucide-react';

// Theme Context
const ThemeContext = createContext();

const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

const ThemeProvider = ({ children }) => {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem('theme');
        if (saved) {
            setIsDark(saved === 'dark');
        } else {
            setIsDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        if (isDark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDark]);

    const toggleTheme = () => setIsDark(!isDark);

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

// Mock Data
const mockCelebrities = [
    {
        id: 1,
        nickname: "The Rock",
        first_name: "Dwayne",
        last_name: "Johnson",
        age: 51,
        date_of_birth: "1972-05-02",
        description: "Dwayne Douglas Johnson, also known by his ring name The Rock, is an American actor, businessman, and former professional wrestler. Widely regarded as one of the greatest professional wrestlers of all time, he was integral to the development and success of the WWE during the Attitude Era.",
        images: ["https://images.unsplash.com/photo-1566492031773-4f4e44671d66?w=400&h=400&fit=crop&crop=face"],
        known_for: ["Wrestling", "Jumanji", "Fast & Furious", "Moana"],
        fictional_character: false,
        actor_name: null,
        from_work: null,
        instagram: "https://www.instagram.com/therock/",
        twitter: "https://twitter.com/TheRock",
        facebook: "https://www.facebook.com/DwayneJohnson"
    },
    {
        id: 2,
        nickname: "Iron Man",
        first_name: "Robert",
        last_name: "Downey Jr.",
        age: 58,
        date_of_birth: "1965-04-04",
        description: "Robert John Downey Jr. is an American actor and producer. His career has been characterized by critical and popular success in his youth, followed by a period of substance abuse and legal troubles, before a resurgence of commercial success later in his career.",
        images: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face"],
        known_for: ["Iron Man", "Sherlock Holmes", "Avengers", "Chaplin"],
        fictional_character: false,
        actor_name: null,
        from_work: null,
        instagram: "https://www.instagram.com/robertdowneyjr/",
        twitter: "https://twitter.com/RobertDowneyJr",
        facebook: "https://www.facebook.com/RobertDowneyJr"
    },
    {
        id: 3,
        nickname: "Wonder Woman",
        first_name: "Gal",
        last_name: "Gadot",
        age: 38,
        date_of_birth: "1985-04-30",
        description: "Gal Gadot-Varsano is an Israeli actress and model. At age 18, she was crowned Miss Israel 2004. She then served in the Israel Defense Forces for two years, and began studying at IDC Herzliya while building her modeling and acting careers.",
        images: ["https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face"],
        known_for: ["Wonder Woman", "Fast & Furious", "Justice League", "Red Notice"],
        fictional_character: false,
        actor_name: null,
        from_work: null,
        instagram: "https://www.instagram.com/gal_gadot/",
        twitter: "https://twitter.com/GalGadot",
        facebook: "https://www.facebook.com/GalGadot"
    },
    {
        id: 4,
        nickname: "Captain America",
        first_name: "Chris",
        last_name: "Evans",
        age: 42,
        date_of_birth: "1981-06-13",
        description: "Christopher Robert Evans is an American actor. He began his career with roles in television series, such as in Opposite Sex in 2000. Following appearances in several teen films including Not Another Teen Movie, he gained attention for his portrayal of the Marvel Comics character the Human Torch.",
        images: ["https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face"],
        known_for: ["Captain America", "Avengers", "Knives Out", "Fantastic Four"],
        fictional_character: false,
        actor_name: null,
        from_work: null,
        instagram: null,
        twitter: null,
        facebook: null
    },
    {
        id: 5,
        nickname: "Scarlett",
        first_name: "Scarlett",
        last_name: "Johansson",
        age: 39,
        date_of_birth: "1984-11-22",
        description: "Scarlett Ingrid Johansson is an American actress. The world's highest-paid actress in 2018 and 2019, she has featured multiple times on the Forbes Celebrity 100 list. Time magazine named her one of the 100 most influential people in the world in 2021.",
        images: ["https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face"],
        known_for: ["Black Widow", "Lost in Translation", "Marriage Story", "Avengers"],
        fictional_character: false,
        actor_name: null,
        from_work: null,
        instagram: null,
        twitter: null,
        facebook: null
    },
    {
        id: 6,
        nickname: "Black Panther",
        first_name: "Chadwick",
        last_name: "Boseman",
        age: 43,
        date_of_birth: "1976-11-29",
        description: "Chadwick Aaron Boseman was an American actor. During his two-decade career, Boseman received multiple accolades, including a Golden Globe Award, a Screen Actors Guild Award, and a Critics' Choice Movie Award, plus a nomination for an Academy Award.",
        images: ["https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face"],
        known_for: ["Black Panther", "42", "Get on Up", "Ma Rainey's Black Bottom"],
        fictional_character: false,
        actor_name: null,
        from_work: null,
        instagram: null,
        twitter: null,
        facebook: null
    }
];

// Theme Toggle Component
const ThemeToggle = () => {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors duration-200"
            aria-label="Toggle theme"
        >
            {isDark ? (
                <Sun className="w-5 h-5 text-yellow-500" />
            ) : (
                <Moon className="w-5 h-5 text-gray-700" />
            )}
        </button>
    );
};

// Social Media Icons Component
const SocialMediaLinks = ({ instagram, twitter, facebook }) => {
    const links = [
        { url: instagram, icon: Instagram, label: 'Instagram', color: 'text-pink-500' },
        { url: twitter, icon: Twitter, label: 'Twitter', color: 'text-blue-400' },
        { url: facebook, icon: Facebook, label: 'Facebook', color: 'text-blue-600' }
    ].filter(link => link.url);

    if (links.length === 0) return null;

    return (
        <div className="flex gap-4 justify-center">
            {links.map(({ url, icon: Icon, label, color }) => (
                <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${color} hover:scale-110 transition-transform duration-200`}
                    aria-label={label}
                >
                    <Icon className="w-6 h-6" />
                </a>
            ))}
        </div>
    );
};

// Celebrity Card Component
const CelebrityCard = ({ celebrity, className = "" }) => {
    return (
        <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden ${className}`}>
            <div className="p-8">
                {/* Profile Picture */}
                <div className="flex justify-center mb-6">
                    <div className="relative">
                        <img
                            src={celebrity.images[0] || `https://placehold.co/120x120/7C3AED/FFFFFF?text=${celebrity.first_name[0]}${celebrity.last_name[0]}`}
                            alt={`${celebrity.first_name} ${celebrity.last_name}`}
                            className="w-24 h-24 rounded-full object-cover ring-4 ring-primary-500 ring-opacity-30"
                        />
                    </div>
                </div>

                {/* Name and Nickname */}
                <div className="text-center mb-6">
                    {celebrity.nickname && (
                        <h2 className="text-2xl font-bold text-primary-500 mb-2">
                            "{celebrity.nickname}"
                        </h2>
                    )}
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {celebrity.first_name} {celebrity.last_name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        Age {celebrity.age} • Born {new Date(celebrity.date_of_birth).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </p>
                </div>

                {/* Description */}
                <div className="mb-6">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                        {celebrity.description}
                    </p>
                </div>

                {/* Known For Tags */}
                <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Known For:</h4>
                    <div className="flex flex-wrap gap-2">
                        {celebrity.known_for.map((item, index) => (
                            <span
                                key={index}
                                className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 rounded-full text-xs font-medium"
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Social Media Links */}
                <SocialMediaLinks
                    instagram={celebrity.instagram}
                    twitter={celebrity.twitter}
                    facebook={celebrity.facebook}
                />
            </div>
        </div>
    );
};

// Main Input Component
const SearchInput = ({ onSearch, onShowAll }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="relative">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Enter a celebrity name..."
                        className="w-full px-6 py-4 text-lg rounded-2xl border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:border-primary-500 focus:ring-4 focus:ring-primary-500 focus:ring-opacity-20 focus:shadow-glow outline-none transition-all duration-300"
                    />
                    <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
                </div>
                <div className="flex gap-4">
                    <button
                        type="submit"
                        className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-primary-500 focus:ring-opacity-20 outline-none"
                    >
                        Search Celebrity
                    </button>
                    <button
                        type="button"
                        onClick={onShowAll}
                        className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-gray-500 focus:ring-opacity-20 outline-none"
                    >
                        Show All Celebrities
                    </button>
                </div>
            </form>
        </div>
    );
};

// Main App Component
const App = () => {
    const [view, setView] = useState('main'); // 'main', 'celebrity', 'all'
    const [selectedCelebrity, setSelectedCelebrity] = useState(null);

    const handleSearch = (query) => {
        const found = mockCelebrities.find(
            celebrity =>
                celebrity.nickname.toLowerCase().includes(query.toLowerCase()) ||
                celebrity.first_name.toLowerCase().includes(query.toLowerCase()) ||
                celebrity.last_name.toLowerCase().includes(query.toLowerCase()) ||
                `${celebrity.first_name} ${celebrity.last_name}`.toLowerCase().includes(query.toLowerCase())
        );

        if (found) {
            setSelectedCelebrity(found);
            setView('celebrity');
        } else {
            // Show a random celebrity if not found
            const randomCelebrity = mockCelebrities[Math.floor(Math.random() * mockCelebrities.length)];
            setSelectedCelebrity(randomCelebrity);
            setView('celebrity');
        }
    };

    const handleShowAll = () => {
        setView('all');
    };

    const handleBack = () => {
        setView('main');
        setSelectedCelebrity(null);
    };

    const handleCelebrityClick = (celebrity) => {
        setSelectedCelebrity(celebrity);
        setView('celebrity');
    };

    return (
        <ThemeProvider>
            <div className="min-h-screen bg-gray-50 dark:bg-dark-900 transition-colors duration-300">
                {/* Header */}
                <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                {view !== 'main' && (
                                    <button
                                        onClick={handleBack}
                                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                                        aria-label="Go back"
                                    >
                                        <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                                    </button>
                                )}
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Celebrity Chatbot
                                </h1>
                            </div>
                            <ThemeToggle />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {view === 'main' && (
                        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                            <div className="mb-12">
                                <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                    Discover Celebrity Information
                                </h2>
                                <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl">
                                    Search for your favorite celebrities and explore detailed information about their lives, careers, and achievements.
                                </p>
                            </div>
                            <SearchInput onSearch={handleSearch} onShowAll={handleShowAll} />
                        </div>
                    )}

                    {view === 'celebrity' && selectedCelebrity && (
                        <div className="flex justify-center">
                            <CelebrityCard celebrity={selectedCelebrity} className="max-w-2xl w-full" />
                        </div>
                    )}

                    {view === 'all' && (
                        <div>
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                                    All Celebrities
                                </h2>
                                <p className="text-gray-600 dark:text-gray-300">
                                    Browse through our complete collection of celebrity profiles
                                </p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {mockCelebrities.map((celebrity) => (
                                    <div
                                        key={celebrity.id}
                                        className="cursor-pointer transform hover:scale-105 transition-transform duration-200"
                                        onClick={() => handleCelebrityClick(celebrity)}
                                    >
                                        <CelebrityCard celebrity={celebrity} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>

                {/* Footer */}
                <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="text-center text-gray-600 dark:text-gray-400">
                            <p>&copy; 2023 Celebrity Chatbot. Built with React, Vite, and Tailwind CSS.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </ThemeProvider>
    );
};

export default App;