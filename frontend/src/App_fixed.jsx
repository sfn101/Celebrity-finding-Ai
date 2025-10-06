import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import {
    Moon, Sun, Search, ArrowLeft, Instagram, Twitter, Facebook,
    ExternalLink, X, ChevronLeft, ChevronRight, Download,
    LogOut, Shield, Settings, Edit, Trash2, User, Home as HomeIcon
} from 'lucide-react';
import {
    searchCelebrity, getAllCelebrities, searchCelebritiesInDatabase,
    healthCheck, updateCelebrity, deleteCelebrity, deleteCelebrityImages,
    logout
} from './apiService.js';
import { testConnection } from './connectionTest.js';
import { AuthProvider, useAuth } from './AuthContext.jsx';
import Login from './components/Login.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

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

// Header Component with Authentication
const Header = () => {
    const { isAuthenticated, isAdmin, getCurrentUser, logoutUser } = useAuth();
    const location = useLocation();
    const user = getCurrentUser();

    const handleLogout = async () => {
        await logout();
        logoutUser();
    };

    const isLoginPage = location.pathname === '/login';
    const isDashboardPage = location.pathname === '/dashboard';

    return (
        <header className="bg-white dark:bg-gray-800 shadow border-b border-gray-200 dark:border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-sm">CB</span>
                            </div>
                            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                                Celebrity Chatbot
                            </h1>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-4">
                        {/* Navigation Links */}
                        {!isLoginPage && (
                            <>
                                <Link
                                    to="/"
                                    className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                                >
                                    <HomeIcon className="w-4 h-4 inline mr-2" />
                                    Home
                                </Link>

                                {isAdmin() && !isDashboardPage && (
                                    <Link
                                        to="/dashboard"
                                        className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200"
                                    >
                                        <Shield className="w-4 h-4 inline mr-2" />
                                        Dashboard
                                    </Link>
                                )}
                            </>
                        )}

                        {/* Theme Toggle */}
                        <ThemeToggle />

                        {/* Authentication Controls */}
                        {isAuthenticated() ? (
                            <div className="flex items-center space-x-3">
                                <div className="text-sm text-gray-700 dark:text-gray-300">
                                    <span className="font-medium">{user?.username}</span>
                                    {user?.isAdmin && (
                                        <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                                            <Shield className="w-3 h-3 mr-1" />
                                            Admin
                                        </span>
                                    )}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                                >
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Logout
                                </button>
                            </div>
                        ) : !isLoginPage && (
                            <Link
                                to="/login"
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
                            >
                                <User className="w-4 h-4 mr-2" />
                                Admin Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </header>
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

// Lightbox Component
const Lightbox = ({ images, initialIndex, isOpen, onClose, celebrityName }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);

    useEffect(() => {
        setCurrentIndex(initialIndex);
    }, [initialIndex]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return;

            switch (e.key) {
                case 'Escape':
                    onClose();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    setCurrentIndex(prev => prev === 0 ? images.length - 1 : prev - 1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    setCurrentIndex(prev => prev === images.length - 1 ? 0 : prev + 1);
                    break;
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, images.length, onClose]);

    if (!isOpen || !images.length) return null;

    const currentImage = images[currentIndex];

    const handlePrevious = () => {
        setCurrentIndex(prev => prev === 0 ? images.length - 1 : prev - 1);
    };

    const handleNext = () => {
        setCurrentIndex(prev => prev === images.length - 1 ? 0 : prev + 1);
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = currentImage;
        link.download = `${celebrityName}-photo-${currentIndex + 1}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-all duration-200"
                aria-label="Close lightbox"
            >
                <X className="w-6 h-6" />
            </button>

            {images.length > 1 && (
                <>
                    <button
                        onClick={handlePrevious}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-all duration-200"
                        aria-label="Previous image"
                    >
                        <ChevronLeft className="w-8 h-8" />
                    </button>

                    <button
                        onClick={handleNext}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 z-10 p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-all duration-200"
                        aria-label="Next image"
                    >
                        <ChevronRight className="w-8 h-8" />
                    </button>
                </>
            )}

            <button
                onClick={handleDownload}
                className="absolute bottom-4 right-4 text-white hover:text-gray-300 z-10 p-2 rounded-full bg-black bg-opacity-50 hover:bg-opacity-70 transition-all duration-200"
                aria-label="Download image"
            >
                <Download className="w-5 h-5" />
            </button>

            <div className="max-w-7xl max-h-full p-4 flex items-center justify-center">
                <img
                    src={currentImage}
                    alt={`${celebrityName} - Photo ${currentIndex + 1}`}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                    loading="lazy"
                />
            </div>

            {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white text-sm bg-black bg-opacity-50 px-3 py-1 rounded-full">
                    {currentIndex + 1} of {images.length}
                </div>
            )}
        </div>
    );
};

// Celebrity Card Component with Admin Controls
const CelebrityCard = ({ celebrity, onEdit, onDelete }) => {
    const { isAdmin } = useAuth();
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxIndex, setLightboxIndex] = useState(0);

    const openLightbox = (index) => {
        setLightboxIndex(index);
        setLightboxOpen(true);
    };

    const handleEdit = (e) => {
        e.stopPropagation();
        onEdit?.(celebrity);
    };

    const handleDelete = (e) => {
        e.stopPropagation();
        if (window.confirm(`Are you sure you want to delete ${celebrity.first_name} ${celebrity.last_name}?`)) {
            onDelete?.(celebrity);
        }
    };

    return (
        <>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow duration-300 relative">
                {/* Admin Controls */}
                {isAdmin() && (
                    <div className="absolute top-3 right-3 flex space-x-2 z-10">
                        <button
                            onClick={handleEdit}
                            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-md transition-colors duration-200"
                            title="Edit Celebrity"
                        >
                            <Edit className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleDelete}
                            className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md transition-colors duration-200"
                            title="Delete Celebrity"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Celebrity Image */}
                {celebrity.images && celebrity.images.length > 0 && (
                    <div className="relative">
                        <img
                            src={celebrity.images[0]}
                            alt={`${celebrity.first_name} ${celebrity.last_name}`}
                            className="w-full h-64 object-cover cursor-pointer"
                            onClick={() => openLightbox(0)}
                            loading="lazy"
                        />
                        {celebrity.images.length > 1 && (
                            <span className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                                +{celebrity.images.length - 1} more
                            </span>
                        )}
                    </div>
                )}

                <div className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {celebrity.first_name} {celebrity.last_name}
                    </h2>

                    {celebrity.nickname && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            "{celebrity.nickname}"
                        </p>
                    )}

                    {celebrity.description && (
                        <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
                            {celebrity.description}
                        </p>
                    )}

                    {celebrity.known_for && celebrity.known_for.length > 0 && (
                        <div className="mb-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Known For:</h3>
                            <div className="flex flex-wrap gap-2">
                                {celebrity.known_for.slice(0, 3).map((item, index) => (
                                    <span
                                        key={index}
                                        className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-full text-sm"
                                    >
                                        {item}
                                    </span>
                                ))}
                                {celebrity.known_for.length > 3 && (
                                    <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full text-sm">
                                        +{celebrity.known_for.length - 3} more
                                    </span>
                                )}
                            </div>
                        </div>
                    )}

                    <SocialMediaLinks
                        instagram={celebrity.instagram}
                        twitter={celebrity.twitter}
                        facebook={celebrity.facebook}
                    />
                </div>
            </div>

            <Lightbox
                images={celebrity.images || []}
                initialIndex={lightboxIndex}
                isOpen={lightboxOpen}
                onClose={() => setLightboxOpen(false)}
                celebrityName={`${celebrity.first_name} ${celebrity.last_name}`}
            />
        </>
    );
};

// Search Component
const SearchBox = ({ onSearch, loading }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
        }
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for a celebrity... (e.g., 'Tom Hanks', 'Emma Stone')"
                    className="w-full px-6 py-4 pr-12 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-full focus:outline-none focus:border-primary-500 dark:focus:border-primary-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-colors duration-200"
                    disabled={loading}
                />
                <button
                    type="submit"
                    disabled={loading || !query.trim()}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-3 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-400 text-white rounded-full transition-all duration-200 disabled:cursor-not-allowed"
                >
                    <Search className="w-5 h-5" />
                </button>
            </div>
        </form>
    );
};

// Main Home Component
const Home = () => {
    const [celebrities, setCelebrities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState(null);

    // Test backend connection on component mount
    useEffect(() => {
        const checkConnection = async () => {
            try {
                const result = await testConnection();
                setConnectionStatus(result);
                if (result.success) {
                    // Load existing celebrities
                    loadCelebrities();
                }
            } catch (error) {
                setConnectionStatus({ success: false, message: 'Connection test failed' });
            }
        };
        checkConnection();
    }, []);

    const loadCelebrities = async () => {
        try {
            const response = await getAllCelebrities();
            if (response.success) {
                setCelebrities(response.celebrities);
            }
        } catch (error) {
            console.error('Failed to load celebrities:', error);
        }
    };

    // Search for celebrity using AI agent
    const handleSearch = async (query) => {
        setLoading(true);
        setError(null);

        try {
            const response = await searchCelebrity(query);

            if (response.success) {
                if (response.celebrity) {
                    // Add to celebrities list if not already there
                    setCelebrities(prev => {
                        const exists = prev.some(c => c.id === response.celebrity.id);
                        return exists ? prev : [response.celebrity, ...prev];
                    });
                } else {
                    setError(response.message || 'No celebrity information found for this query.');
                }
            } else {
                setError(response.error || 'Search failed');
            }
        } catch (error) {
            setError(error.message || 'Network error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleEditCelebrity = async (celebrity) => {
        // TODO: Implement edit modal
        console.log('Edit celebrity:', celebrity);
        alert('Edit functionality coming soon!');
    };

    const handleDeleteCelebrity = async (celebrity) => {
        try {
            const response = await deleteCelebrity(celebrity.id);
            if (response.success) {
                setCelebrities(prev => prev.filter(c => c.id !== celebrity.id));
            } else {
                setError(response.error || 'Failed to delete celebrity');
            }
        } catch (error) {
            setError(error.message || 'Failed to delete celebrity');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
                        Celebrity <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">Chatbot</span>
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                        Discover detailed information about your favorite celebrities using our AI-powered search engine.
                    </p>

                    <SearchBox onSearch={handleSearch} loading={loading} />
                </div>

                {/* Connection Status */}
                {connectionStatus && !connectionStatus.success && (
                    <div className="max-w-2xl mx-auto mb-8">
                        <div className="bg-yellow-50 dark:bg-yellow-900/50 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                            <p className="text-yellow-700 dark:text-yellow-300 text-center">
                                ⚠️ Backend connection issue. Some features may be limited.
                            </p>
                        </div>
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
                        <p className="text-gray-600 dark:text-gray-300">Searching for celebrity information...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="max-w-2xl mx-auto mb-8">
                        <div className="bg-red-50 dark:bg-red-900/50 border border-red-200 dark:border-red-800 rounded-lg p-4">
                            <p className="text-red-700 dark:text-red-300 text-center">{error}</p>
                        </div>
                    </div>
                )}

                {/* Celebrities Grid */}
                {!loading && celebrities.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {celebrities.map((celebrity) => (
                            <CelebrityCard
                                key={celebrity.id}
                                celebrity={celebrity}
                                onEdit={handleEditCelebrity}
                                onDelete={handleDeleteCelebrity}
                            />
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && celebrities.length === 0 && (
                    <div className="text-center py-12">
                        <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            No Celebrities Yet
                        </h3>
                        <p className="text-gray-600 dark:text-gray-300">
                            Start by searching for your favorite celebrities to build your collection!
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
};

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
    const { isAuthenticated, isAdmin } = useAuth();

    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    if (requireAdmin && !isAdmin()) {
        return <Navigate to="/" replace />;
    }

    return children;
};

// Main App Component
const App = () => {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                        <Header />
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route
                                path="/dashboard"
                                element={
                                    <ProtectedRoute requireAdmin={true}>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                }
                            />
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </div>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
};

export default App;