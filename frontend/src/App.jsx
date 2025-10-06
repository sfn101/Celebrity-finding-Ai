import React, { createContext, useContext, useState, useEffect } from 'react';
import { Moon, Sun, Search, ArrowLeft, Instagram, Twitter, Facebook, ExternalLink, X, ChevronLeft, ChevronRight, Download, Settings, LogOut, Trash2, Edit, Eye, Shield } from 'lucide-react';
import { searchCelebrity, getAllCelebrities, getAllCelebritiesAdmin, searchCelebritiesInDatabase, healthCheck, adminLogin, adminLogout, checkAuth, updateCelebrity, deleteCelebrity, searchCelebrityByName } from './apiService.js';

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

// Admin Context
const AdminContext = createContext();

const useAdmin = () => {
    const context = useContext(AdminContext);
    if (!context) {
        throw new Error('useAdmin must be used within an AdminProvider');
    }
    return context;
};

const AdminProvider = ({ children }) => {
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if admin is logged in on app load
        const checkAdminStatus = async () => {
            try {
                const result = await checkAuth();
                setIsAdmin(result.is_admin || false);
            } catch (error) {
                console.error('Auth check failed:', error);
                setIsAdmin(false);
            }
            setLoading(false);
        };

        checkAdminStatus();
    }, []);

    const login = async (username, password) => {
        try {
            const result = await adminLogin(username, password);
            if (result.success) {
                setIsAdmin(true);
                return { success: true };
            } else {
                return { success: false, error: result.error };
            }
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = async () => {
        try {
            await adminLogout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setIsAdmin(false);
        }
    };

    return (
        <AdminContext.Provider value={{ isAdmin, login, logout, loading }}>
            {children}
        </AdminContext.Provider>
    );
};

// Admin Login Modal Component
const AdminLoginModal = ({ isOpen, onClose }) => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAdmin();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const result = await login(credentials.username, credentials.password);

        if (result.success) {
            onClose();
            setCredentials({ username: '', password: '' });
        } else {
            setError(result.error || 'Login failed');
        }

        setLoading(false);
    };

    const handleClose = () => {
        if (!loading) {
            onClose();
            setCredentials({ username: '', password: '' });
            setError('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary-500" />
                            Admin Login
                        </h2>
                        <button
                            onClick={handleClose}
                            disabled={loading}
                            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Username
                            </label>
                            <input
                                type="text"
                                value={credentials.username}
                                onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                placeholder="Enter admin username"
                                required
                                disabled={loading}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                value={credentials.password}
                                onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                placeholder="Enter admin password"
                                required
                                disabled={loading}
                            />
                        </div>

                        {error && (
                            <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/30 p-2 rounded">
                                {error}
                            </div>
                        )}

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={loading}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading || !credentials.username || !credentials.password}
                                className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Logging in...' : 'Login'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

// Celebrity Edit Modal Component
const CelebrityEditModal = ({ celebrity, isOpen, onClose, onUpdate }) => {
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [newImageUrl, setNewImageUrl] = useState('');

    useEffect(() => {
        if (celebrity && isOpen) {
            setFormData({
                nickname: celebrity.nickname || '',
                first_name: celebrity.first_name || '',
                last_name: celebrity.last_name || '',
                age: celebrity.age || '',
                date_of_birth: celebrity.date_of_birth || '',
                description: celebrity.description || '',
                images: celebrity.images || [],
                known_for: celebrity.known_for || [],
                instagram: celebrity.instagram || '',
                twitter: celebrity.twitter || '',
                facebook: celebrity.facebook || '',
                actor_name: celebrity.actor_name || '',
                from_work: celebrity.from_work || '',
                fictional_character: celebrity.fictional_character || false
            });
        }
    }, [celebrity, isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await updateCelebrity(celebrity.id, formData);
            if (response.success) {
                onUpdate(response.celebrity);
                onClose();
            } else {
                setError(response.error || 'Update failed');
            }
        } catch (error) {
            console.error('Update error:', error);
            setError(error.message || 'Update failed');
        }

        setLoading(false);
    };

    const handleClose = () => {
        if (!loading) {
            onClose();
            setError('');
            setNewImageUrl('');
        }
    };

    const handleAddImage = () => {
        if (newImageUrl.trim()) {
            setFormData(prev => ({
                ...prev,
                images: [...(prev.images || []), newImageUrl.trim()]
            }));
            setNewImageUrl('');
        }
    };

    const handleRemoveImage = (index) => {
        setFormData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    const handleAddKnownFor = () => {
        setFormData(prev => ({
            ...prev,
            known_for: [...(prev.known_for || []), '']
        }));
    };

    const handleRemoveKnownFor = (index) => {
        setFormData(prev => ({
            ...prev,
            known_for: prev.known_for.filter((_, i) => i !== index)
        }));
    };

    const handleKnownForChange = (index, value) => {
        setFormData(prev => ({
            ...prev,
            known_for: prev.known_for.map((item, i) => i === index ? value : item)
        }));
    };

    if (!isOpen || !celebrity) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Edit className="w-5 h-5 text-primary-500" />
                            Edit Celebrity
                        </h2>
                        <button
                            onClick={handleClose}
                            disabled={loading}
                            className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    First Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.first_name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Last Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.last_name}
                                    onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Nickname
                                </label>
                                <input
                                    type="text"
                                    value={formData.nickname}
                                    onChange={(e) => setFormData(prev => ({ ...prev, nickname: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Age
                                </label>
                                <input
                                    type="text"
                                    value={formData.age}
                                    onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Description
                            </label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                rows="3"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                disabled={loading}
                            />
                        </div>

                        {/* Character Information */}
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg space-y-4">
                            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Character Information</h3>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="fictional_character"
                                    checked={formData.fictional_character}
                                    onChange={(e) => setFormData(prev => ({ ...prev, fictional_character: e.target.checked }))}
                                    className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    disabled={loading}
                                />
                                <label htmlFor="fictional_character" className="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                    This is a fictional character
                                </label>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Actor Name (if fictional character)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.actor_name}
                                        onChange={(e) => setFormData(prev => ({ ...prev, actor_name: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="e.g. Ryan Reynolds"
                                        disabled={loading}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        From Work (movie, show, book, etc.)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.from_work}
                                        onChange={(e) => setFormData(prev => ({ ...prev, from_work: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                        placeholder="e.g. Deadpool, Marvel Universe"
                                        disabled={loading}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Instagram
                                </label>
                                <input
                                    type="url"
                                    value={formData.instagram}
                                    onChange={(e) => setFormData(prev => ({ ...prev, instagram: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Twitter
                                </label>
                                <input
                                    type="url"
                                    value={formData.twitter}
                                    onChange={(e) => setFormData(prev => ({ ...prev, twitter: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Facebook
                                </label>
                                <input
                                    type="url"
                                    value={formData.facebook}
                                    onChange={(e) => setFormData(prev => ({ ...prev, facebook: e.target.value }))}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                            </div>
                        </div>

                        {/* Image Management */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Images
                            </label>

                            {/* Current Images */}
                            {formData.images && formData.images.length > 0 && (
                                <div className="mb-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {formData.images.map((imageUrl, index) => (
                                            <div key={index} className="flex items-center gap-2 p-2 border border-gray-200 dark:border-gray-600 rounded-lg">
                                                <img
                                                    src={imageUrl}
                                                    alt={`Image ${index + 1}`}
                                                    className="w-12 h-12 object-cover rounded"
                                                    onError={(e) => {
                                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yOCAzMkgxMkMxMC44OTU0IDMyIDEwIDMxLjEwNDYgMTAgMzBWMTBDMTAgOC44OTU0MyAxMC44OTU0IDggMTIgOEgyOEMyOS4xMDQ2IDggMzAgOC44OTU0MyAzMCAxMFYzMEMzMCAzMS4xMDQ2IDI5LjEwNDYgMzIgMjggMzJaIiBzdHJva2U9IiM5Q0EzQUYiIHN0cm9rZS13aWR0aD0iMiIvPgo8cGF0aCBkPSJNMTQgMTRIMTZWMTZIMTRWMTRaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik0xMCAyNkwyMCAyMEwyNiAyNlYzMEgxMFYyNloiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+';
                                                    }}
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <div className="text-sm text-gray-600 dark:text-gray-400 truncate">
                                                        {imageUrl}
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveImage(index)}
                                                    disabled={loading}
                                                    className="p-1 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                                    title="Remove image"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Add New Image */}
                            <div className="flex gap-2">
                                <input
                                    type="url"
                                    value={newImageUrl}
                                    onChange={(e) => setNewImageUrl(e.target.value)}
                                    placeholder="Enter image URL..."
                                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    onClick={handleAddImage}
                                    disabled={loading || !newImageUrl.trim()}
                                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Add
                                </button>
                            </div>
                        </div>

                        {/* Known For Management */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Known For
                            </label>

                            {/* Current Known For Items */}
                            {formData.known_for && formData.known_for.length > 0 && (
                                <div className="mb-3 space-y-2">
                                    {formData.known_for.map((item, index) => (
                                        <div key={index} className="flex gap-2">
                                            <input
                                                type="text"
                                                value={item}
                                                onChange={(e) => handleKnownForChange(index, e.target.value)}
                                                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                                placeholder={`Known for item ${index + 1}`}
                                                disabled={loading}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveKnownFor(index)}
                                                disabled={loading}
                                                className="p-2 text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                                                title="Remove item"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add New Known For Item */}
                            <button
                                type="button"
                                onClick={handleAddKnownFor}
                                disabled={loading}
                                className="w-full px-3 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-lg hover:border-primary-500 hover:text-primary-500 transition-colors"
                            >
                                + Add Known For Item
                            </button>
                        </div>

                        {error && (
                            <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/30 p-2 rounded">
                                {error}
                            </div>
                        )}

                        <div className="flex gap-3 pt-4">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={loading}
                                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Updating...' : 'Update Celebrity'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

// Admin Button Component
const AdminButton = ({ onLogin }) => {
    const { isAdmin, logout } = useAdmin();

    if (isAdmin) {
        return (
            <button
                onClick={logout}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                title="Admin Logout"
            >
                <LogOut className="w-4 h-4" />
                Logout
            </button>
        );
    }

    return (
        <button
            onClick={onLogin}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Admin Login"
        >
            <Settings className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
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

    // Safe fallback image with proper null checks
    const firstName = celebrity.first_name || 'Unknown';
    const lastName = celebrity.last_name || 'Unknown';
    const fallbackImage = `https://placehold.co/300x300/7C3AED/FFFFFF?text=${firstName[0]}${lastName[0]}`;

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
                                    alt={`${firstName} ${lastName}`}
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
                                            alt={`${firstName} ${lastName} - Image ${index + 1}`}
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
                                            alt={`${firstName} ${lastName} - Image ${index + 1}`}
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
                        {firstName} {lastName}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mt-1">
                        Age {celebrity.age || 'Unknown'} • Born {celebrity.date_of_birth ? new Date(celebrity.date_of_birth).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        }) : 'Unknown'}
                    </p>
                </div>

                {/* Description */}
                {celebrity.description && (
                    <div className="mb-6">
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                            {celebrity.description}
                        </p>
                    </div>
                )}

                {/* Character Information */}
                {(celebrity.fictional_character || celebrity.actor_name || celebrity.from_work) && (
                    <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        {celebrity.fictional_character && (
                            <div className="flex items-center gap-2 mb-2">
                                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-xs font-medium">
                                    Fictional Character
                                </span>
                            </div>
                        )}
                        {celebrity.actor_name && (
                            <div className="mb-2">
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Portrayed by: </span>
                                <span className="text-sm text-gray-800 dark:text-gray-200 font-medium">{celebrity.actor_name}</span>
                            </div>
                        )}
                        {celebrity.from_work && (
                            <div>
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">From: </span>
                                <span className="text-sm text-gray-800 dark:text-gray-200 font-medium">{celebrity.from_work}</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Known For Tags */}
                {celebrity.known_for && celebrity.known_for.length > 0 && (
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
                )}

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
                celebrityName={`${firstName} ${lastName}`}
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

// Main App Content Component (contains all the app logic)
const AppContent = () => {
    const [view, setView] = useState('main'); // 'main', 'celebrity', 'all'
    const [selectedCelebrity, setSelectedCelebrity] = useState(null);
    const [celebrities, setCelebrities] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [connectionStatus, setConnectionStatus] = useState(null);

    // Admin modal states
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCelebrity, setEditingCelebrity] = useState(null);

    const { isAdmin } = useAdmin();

    // Test backend connection on app load with retry
    useEffect(() => {
        const checkConnection = async (retries = 2) => {
            for (let i = 0; i < retries; i++) {
                try {
                    const health = await healthCheck();
                    const result = {
                        success: true,
                        message: 'Backend connection successful!',
                        health
                    };
                    setConnectionStatus(result);
                    console.log('✅ Backend connected');
                    return;
                    // If failed and has more retries, wait and try again
                    if (i < retries - 1) {
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                } catch (error) {
                    console.warn(`Connection attempt ${i + 1} failed:`, error.message);
                    // Set error result for this attempt
                    const errorResult = {
                        success: false,
                        message: 'Failed to connect to backend. Make sure the Flask server is running on http://localhost:5000',
                        error: error.message
                    };
                    if (i === retries - 1) {
                        setConnectionStatus(errorResult);
                    }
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

    // Admin handlers
    const handleEditCelebrity = (celebrity) => {
        setEditingCelebrity(celebrity);
        setShowEditModal(true);
    };

    const handleDeleteCelebrity = async (celebrity) => {
        if (window.confirm(`Are you sure you want to delete ${celebrity.first_name} ${celebrity.last_name}?`)) {
            try {
                const response = await deleteCelebrity(celebrity.id);
                if (response.success) {
                    // Remove from local state
                    setCelebrities(prev => prev.filter(c => c.id !== celebrity.id));

                    // If this was the selected celebrity, go back to main
                    if (selectedCelebrity && selectedCelebrity.id === celebrity.id) {
                        setView('main');
                        setSelectedCelebrity(null);
                    }
                } else {
                    setError(response.error || 'Failed to delete celebrity');
                }
            } catch (error) {
                console.error('Delete error:', error);
                setError(error.message || 'Failed to delete celebrity');
            }
        }
    };

    const handleUpdateCelebrity = (updatedCelebrity) => {
        // Update in local state
        setCelebrities(prev => prev.map(c => c.id === updatedCelebrity.id ? updatedCelebrity : c));

        // Update selected celebrity if it's the one being viewed
        if (selectedCelebrity && selectedCelebrity.id === updatedCelebrity.id) {
            setSelectedCelebrity(updatedCelebrity);
        }
    };

    // Load all celebrities for admin (protected endpoint)
    const handleShowAllAdmin = async () => {
        if (!isAdmin) {
            setError('Admin access required');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await getAllCelebritiesAdmin();

            if (response.success) {
                setCelebrities(response.celebrities);
                setView('all');
            } else {
                setError(response.error || 'Failed to load celebrities');
            }
        } catch (err) {
            console.error('Admin load celebrities error:', err);
            setError('Failed to load celebrities. Admin access may be required.');
        } finally {
            setLoading(false);
        }
    };

    return (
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
                                {isAdmin && <span className="text-sm text-primary-500 ml-2">(Admin)</span>}
                            </h1>
                        </div>
                        <div className="flex items-center gap-3">
                            <AdminButton onLogin={() => setShowLoginModal(true)} />
                            <ThemeToggle />
                        </div>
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

                        <SearchInput onSearch={handleSearch} onShowAll={isAdmin ? handleShowAllAdmin : handleShowAll} loading={loading} />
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
                        <div className="relative max-w-2xl w-full">
                            <CelebrityCard celebrity={selectedCelebrity} className="max-w-2xl w-full" />

                            {/* Admin Controls for Single Celebrity View */}
                            {isAdmin && (
                                <div className="absolute top-4 right-4 flex gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2">
                                    <button
                                        onClick={() => handleEditCelebrity(selectedCelebrity)}
                                        className="flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors text-sm"
                                        title="Edit Celebrity"
                                    >
                                        <Edit className="w-4 h-4" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDeleteCelebrity(selectedCelebrity)}
                                        className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors text-sm"
                                        title="Delete Celebrity"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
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
                                    <div key={celebrity.id} className="relative">
                                        <div
                                            className="cursor-pointer transform hover:scale-105 transition-transform duration-200"
                                            onClick={() => handleCelebrityClick(celebrity)}
                                        >
                                            <CelebrityCard celebrity={celebrity} />
                                        </div>

                                        {/* Admin Controls */}
                                        {isAdmin && (
                                            <div className="absolute top-2 right-2 flex gap-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-1">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditCelebrity(celebrity);
                                                    }}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                                                    title="Edit Celebrity"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteCelebrity(celebrity);
                                                    }}
                                                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors"
                                                    title="Delete Celebrity"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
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

            {/* Admin Modals */}
            <AdminLoginModal
                isOpen={showLoginModal}
                onClose={() => setShowLoginModal(false)}
            />

            <CelebrityEditModal
                celebrity={editingCelebrity}
                isOpen={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingCelebrity(null);
                }}
                onUpdate={handleUpdateCelebrity}
            />

            {/* Footer */}
            <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="text-center text-gray-600 dark:text-gray-400">
                        <p>&copy; 2025 Celebrity Chatbot. Built with React, Vite, and Tailwind CSS by Soufiane Amabraa.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

// Main App Component that wraps everything with providers
const App = () => {
    return (
        <ThemeProvider>
            <AdminProvider>
                <AppContent />
            </AdminProvider>
        </ThemeProvider>
    );
};

export default App;