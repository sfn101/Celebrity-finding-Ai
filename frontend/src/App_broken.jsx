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

// State and utility functions will be added in the App component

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
        link.download = `${celebrityName}-image-${currentIndex + 1}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black bg-opacity-90 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal Content */}
            <div className="relative z-10 w-full h-full flex items-center justify-center p-4">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 transition-all duration-200"
                    aria-label="Close lightbox"
                >
                    <X className="w-6 h-6" />
                </button>

                {/* Image Counter */}
                <div className="absolute top-4 left-4 z-20 px-3 py-1 rounded-full bg-black bg-opacity-50 text-white text-sm">
                    {currentIndex + 1} / {images.length}
                </div>

                {/* Download Button */}
                <button
                    onClick={handleDownload}
                    className="absolute top-4 right-16 z-20 p-2 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 transition-all duration-200"
                    aria-label="Download image"
                >
                    <Download className="w-5 h-5" />
                </button>

                {/* Navigation Buttons */}
                {images.length > 1 && (
                    <>
                        <button
                            onClick={handlePrevious}
                            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 transition-all duration-200"
                            aria-label="Previous image"
                        >
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button
                            onClick={handleNext}
                            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black bg-opacity-50 text-white hover:bg-opacity-70 transition-all duration-200"
                            aria-label="Next image"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </>
                )}

                {/* Main Image */}
                <div className="relative max-w-full max-h-full flex items-center justify-center">
                    <img
                        src={currentImage}
                        alt={`${celebrityName} - Image ${currentIndex + 1}`}
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                        style={{ maxHeight: '90vh', maxWidth: '90vw' }}
                    />
                </div>

                {/* Thumbnail Navigation */}
                {images.length > 1 && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
                        <div className="flex gap-2 bg-black bg-opacity-50 rounded-lg p-2 max-w-md overflow-x-auto">
                            {images.map((image, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentIndex(index)}
                                    className={`flex-shrink-0 w-12 h-12 rounded overflow-hidden border-2 transition-all duration-200 ${index === currentIndex
                                        ? 'border-white ring-2 ring-white ring-opacity-50'
                                        : 'border-gray-400 hover:border-white'
                                        }`}
                                >
                                    <img
                                        src={image}
                                        alt={`${celebrityName} - Thumbnail ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Celebrity Card Component
const CelebrityCard = ({ celebrity, className = "" }) => {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [imageLoading, setImageLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [lightboxImageIndex, setLightboxImageIndex] = useState(0);

    // Filter out empty/invalid images
    const validImages = celebrity.images?.filter(img => img && img.trim() !== '') || [];
    const hasImages = validImages.length > 0;

    const fallbackImage = `https://placehold.co/300x300/7C3AED/FFFFFF?text=${celebrity.first_name[0]}${celebrity.last_name[0]}`;

    const handleImageLoad = () => {
        setImageLoading(false);
        setImageError(false);
    };

    const handleImageError = (e) => {
        setImageLoading(false);
        setImageError(true);
        e.target.src = fallbackImage;
    };

    // Reset loading state when image changes
    const handleImageChange = (index) => {
        setSelectedImageIndex(index);
        setImageLoading(true);
        setImageError(false);
    };

    // Open lightbox with specific image
    const openLightbox = (index) => {
        setLightboxImageIndex(index);
        setLightboxOpen(true);
    };

    // Close lightbox
    const closeLightbox = () => {
        setLightboxOpen(false);
    };

    return (
        <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden ${className}`}>
            <div className="p-8">
                {/* Image Gallery */}
                <div className="mb-6">
                    {/* Main Image Display */}
                    <div className="flex justify-center mb-4">
                        <div className="relative">
                            <button
                                onClick={() => hasImages && openLightbox(selectedImageIndex)}
                                className={`relative w-32 h-32 rounded-full overflow-hidden ring-4 ring-primary-500 ring-opacity-30 shadow-lg bg-gray-200 dark:bg-gray-700 transition-all duration-200 ${hasImages ? 'hover:ring-primary-600 hover:ring-opacity-50 hover:scale-105 cursor-pointer' : 'cursor-default'
                                    }`}
                            >
                                {imageLoading && !imageError && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                )}
                                <img
                                    src={hasImages ? validImages[selectedImageIndex] : fallbackImage}
                                    alt={`${celebrity.first_name} ${celebrity.last_name}`}
                                    className="w-full h-full object-cover"
                                    onLoad={handleImageLoad}
                                    onError={handleImageError}
                                    style={{ display: imageLoading ? 'none' : 'block' }}
                                />
                                {hasImages && (
                                    <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center">
                                        <ExternalLink className="w-6 h-6 text-white opacity-0 hover:opacity-100 transition-opacity duration-200" />
                                    </div>
                                )}
                            </button>
                            {hasImages && validImages.length > 1 && (
                                <div className="absolute -bottom-1 -right-1 bg-primary-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                                    {selectedImageIndex + 1}/{validImages.length}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Navigation Arrows for mobile/easy navigation */}
                    {hasImages && validImages.length > 1 && (
                        <div className="flex justify-center gap-4 mb-3">
                            <button
                                onClick={() => handleImageChange(selectedImageIndex === 0 ? validImages.length - 1 : selectedImageIndex - 1)}
                                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                aria-label="Previous image"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleImageChange(selectedImageIndex === validImages.length - 1 ? 0 : selectedImageIndex + 1)}
                                className="p-2 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                                aria-label="Next image"
                            >
                                <ArrowLeft className="w-4 h-4 rotate-180" />
                            </button>
                        </div>
                    )}

                    {/* Image Thumbnails - Show if more than 1 image */}
                    {hasImages && validImages.length > 1 && (
                        <div className="flex justify-center">
                            <div className="flex gap-2 overflow-x-auto max-w-full pb-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
                                {validImages.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleImageChange(index)}
                                        onDoubleClick={() => openLightbox(index)}
                                        className={`flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 bg-gray-200 dark:bg-gray-700 relative group ${index === selectedImageIndex
                                            ? 'border-primary-500 ring-2 ring-primary-500 ring-opacity-30'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${celebrity.first_name} ${celebrity.last_name} - Image ${index + 1}`}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.src = fallbackImage;
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                                            <ExternalLink className="w-3 h-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* All Images Grid - Show when there are many images */}
                    {hasImages && validImages.length > 4 && (
                        <details className="mt-4">
                            <summary className="cursor-pointer text-primary-600 dark:text-primary-400 font-medium text-sm hover:text-primary-700 dark:hover:text-primary-300 transition-colors flex items-center justify-center gap-2">
                                <span>View all {validImages.length} images</span>
                                <ArrowLeft className="w-3 h-3 -rotate-90 transition-transform group-open:rotate-90" />
                            </summary>
                            <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                                {validImages.map((image, index) => (
                                    <button
                                        key={index}
                                        onClick={() => handleImageChange(index)}
                                        onDoubleClick={() => openLightbox(index)}
                                        className={`aspect-square rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105 bg-gray-200 dark:bg-gray-700 relative group ${index === selectedImageIndex
                                            ? 'border-primary-500 ring-2 ring-primary-500 ring-opacity-30'
                                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${celebrity.first_name} ${celebrity.last_name} - Image ${index + 1}`}
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.target.src = fallbackImage;
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
                                            <ExternalLink className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </details>
                    )}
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

            {/* Lightbox */}
            <Lightbox
                images={validImages}
                initialIndex={lightboxImageIndex}
                isOpen={lightboxOpen}
                onClose={closeLightbox}
                celebrityName={`${celebrity.first_name} ${celebrity.last_name}`}
            />
        </div>
    );
};

// Main Input Component
const SearchInput = ({ onSearch, onShowAll, loading }) => {
    const [query, setQuery] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim() && !loading) {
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
                        disabled={loading}
                        className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-primary-500 focus:ring-opacity-20 outline-none"
                    >
                        {loading ? 'Searching...' : 'Search Celebrity'}
                    </button>
                    <button
                        type="button"
                        onClick={onShowAll}
                        disabled={loading}
                        className="flex-1 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:bg-gray-300 disabled:dark:bg-gray-600 disabled:cursor-not-allowed text-gray-700 dark:text-gray-200 font-semibold py-3 px-8 rounded-xl transition-all duration-200 hover:scale-105 focus:ring-4 focus:ring-gray-500 focus:ring-opacity-20 outline-none"
                    >
                        {loading ? 'Loading...' : 'Show All Celebrities'}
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
    const [celebrities, setCelebrities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState(null);

    // Test backend connection on app load with retry
    useEffect(() => {
        const checkConnection = async (retries = 2) => {
            for (let i = 0; i < retries; i++) {
                try {
                    const result = await testConnection();
                    setConnectionStatus(result);
                    if (result.success) {
                        console.log('✅ Backend connected');
                        return;
                    }
                    // If failed and has more retries, wait and try again
                    if (i < retries - 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                } catch (error) {
                    console.warn(`Connection attempt ${i + 1} failed:`, error.message);
                    if (i < retries - 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                }
            }
            // If all retries failed, set as failed but don't show prominent error
            setConnectionStatus({ success: false, message: 'Connection test failed after retries' });
            console.log('⚠️ Backend connection issue (will retry on user action)');
        };

        checkConnection();
    }, []);

    // Search for celebrity using AI agent
    const handleSearch = async (query) => {
        setLoading(true);
        setError(null);

        try {
            const response = await searchCelebrity(query);

            // If search succeeds, clear any connection status warnings
            if (connectionStatus && !connectionStatus.success) {
                setConnectionStatus({ success: true, message: 'Backend connection restored' });
            }

            if (response.success) {
                if (response.celebrity) {
                    setSelectedCelebrity(response.celebrity);
                    setView('celebrity');

                    // Add to celebrities list if not already there
                    setCelebrities(prev => {
                        const exists = prev.some(c => c.id === response.celebrity.id);
                        return exists ? prev : [...prev, response.celebrity];
                    });
                } else {
                    // No celebrity found or non-celebrity query
                    setError(response.message || 'No celebrity information found for this query.');
                }
            } else {
                setError(response.error || 'Failed to search for celebrity');
            }
        } catch (err) {
            console.error('Search error:', err);
            // Check if it's a network error or API error
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                setError('Unable to connect to the backend. Please check if the server is running on http://localhost:5000');
            } else {
                setError('Search failed. Please try again or check the console for details.');
            }
        } finally {
            setLoading(false);
        }
    };

    // Load all celebrities from database
    const handleShowAll = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await getAllCelebrities();

            // If load succeeds, clear any connection status warnings
            if (connectionStatus && !connectionStatus.success) {
                setConnectionStatus({ success: true, message: 'Backend connection restored' });
            }

            if (response.success) {
                setCelebrities(response.celebrities);
                setView('all');
            } else {
                setError(response.error || 'Failed to load celebrities');
            }
        } catch (err) {
            console.error('Load all celebrities error:', err);
            // Check if it's a network error or API error  
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                setError('Unable to connect to the backend. Please check if the server is running on http://localhost:5000');
            } else {
                setError('Failed to load celebrities. Please try again or check the console for details.');
            }
        } finally {
            setLoading(false);
        }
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

                            {/* Connection Status - only show if there's an issue and not dismissed */}
                            {connectionStatus && !connectionStatus.success && connectionStatus.message !== 'dismissed' && (
                                <div className="mb-4 p-2 bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700/50 rounded-lg max-w-2xl w-full flex items-center justify-between">
                                    <p className="text-yellow-700 dark:text-yellow-300 text-xs flex-1">
                                        Connection test failed - but you can still try using the app normally.
                                    </p>
                                    <button
                                        onClick={() => setConnectionStatus({ success: false, message: 'dismissed' })}
                                        className="ml-2 text-yellow-600 hover:text-yellow-800 dark:text-yellow-400 dark:hover:text-yellow-200 text-xs"
                                    >
                                        ✕
                                    </button>
                                </div>
                            )}

                            <SearchInput onSearch={handleSearch} onShowAll={handleShowAll} loading={loading} />
                            {error && (
                                <div className="mt-6 p-4 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg max-w-2xl w-full">
                                    <p className="text-red-700 dark:text-red-300 font-medium">
                                        {error}
                                    </p>
                                </div>
                            )}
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
                                    {loading ? 'Loading celebrities...' :
                                        celebrities.length > 0 ? `Browse through ${celebrities.length} celebrity profiles` :
                                            'No celebrities found. Try searching for some!'}
                                </p>
                            </div>

                            {loading && (
                                <div className="flex justify-center items-center py-12">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                                </div>
                            )}

                            {error && (
                                <div className="text-center py-12">
                                    <div className="p-4 bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 rounded-lg inline-block">
                                        <p className="text-red-700 dark:text-red-300 font-medium">
                                            {error}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {!loading && !error && celebrities.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {celebrities.map((celebrity) => (
                                        <div
                                            key={celebrity.id}
                                            className="cursor-pointer transform hover:scale-105 transition-transform duration-200"
                                            onClick={() => handleCelebrityClick(celebrity)}
                                        >
                                            <CelebrityCard celebrity={celebrity} />
                                        </div>
                                    ))}
                                </div>
                            )}

                            {!loading && !error && celebrities.length === 0 && (
                                <div className="text-center py-12">
                                    <div className="mb-4">
                                        <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                            No Celebrities Yet
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-300 mb-6">
                                            Start by searching for your favorite celebrities to build your collection!
                                        </p>
                                        <button
                                            onClick={() => setView('main')}
                                            className="bg-primary-500 hover:bg-primary-600 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-200"
                                        >
                                            Start Searching
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </main>

                {/* Footer */}
                <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="text-center text-gray-600 dark:text-gray-400">
                            <p>&copy; 2025 Celebrity Chatbot. Built with React, Vite, and Tailwind CSS by Soufiane Amabraa.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </ThemeProvider>
    );
};

export default App;