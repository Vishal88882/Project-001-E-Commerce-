import { useState, useEffect } from 'react'
import { User, Mail, Phone, MapPin, Edit3, Save, Lock, Eye, EyeOff, LogOut } from 'lucide-react'
import { useAusth } from '../../context/AdminAuthContext'

const ADMIN_API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/admin`;

const AdminPanel = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const [authMode, setAuthMode] = useState('login')
    const [showPassword, setShowPassword] = useState(false)
    const [showAdmin_code, setShowAdmin_code] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')

    const [loginData, setLoginData] = useState({
        email: '',
        password: '',
    })

    const [signupData, setSignupData] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        password: '',
        confirmPassword: '',
        admin_code: '',
    })

    const [adminData, setAdminData] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        bio: '',
    })

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    })

    useEffect(() => {
        const savedLogin = localStorage.getItem('isAdminLoggedIn')
        const savedAdmin = localStorage.getItem('adminData')
        if (savedLogin === 'true' && savedAdmin) {
            setAdminData(JSON.parse(savedAdmin))
            setIsLoggedIn(true)
        }
    }, [])

    const applyProfileData = (resData, fallbackFormData = {}) => {
        const profile = resData?.admin || resData?.user || resData?.data || resData || {}
        const merged = {
            name: profile.name || fallbackFormData.name || '',
            email: profile.email || fallbackFormData.email || '',
            phone: profile.phone || fallbackFormData.phone || '',
            location: profile.location || fallbackFormData.location || '',
            bio: profile.bio || fallbackFormData.bio || '',
        }
        setAdminData(merged)
        localStorage.setItem('isAdminLoggedIn', 'true')
        localStorage.setItem('adminData', JSON.stringify(merged))
    }

    const handleProfileChange = (e) => {
        setAdminData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handlePasswordChange = (e) => {
        setPasswords((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleLoginSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setMessage('')

        try {
            setLoading(true)
            const response = await fetch(`${ADMIN_API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    email: loginData.email,
                    password: loginData.password,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.message || 'Login failed')
                return
            }

            applyProfileData(data, { email: loginData.email })
            setIsLoggedIn(true)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleSignupSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setMessage('')

        if (signupData.password !== signupData.confirmPassword) {
            setError("Password doesn't match")
            return
        }

        try {
            setLoading(true)
            const response = await fetch(`${ADMIN_API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    name: signupData.name,
                    email: signupData.email,
                    phone: signupData.phone,
                    location: signupData.location,
                    password: signupData.password,
                    admin_code: signupData.admin_code,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                setError(data.message || 'Signup failed')
                return
            }

            applyProfileData(data, signupData)
            setIsLoggedIn(true)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleSaveProfile = async (e) => {
        e.preventDefault()
        setError('')
        setMessage('')

        if (!isLoggedIn) {
            setError('Login first')
            return
        }

        try {
            setLoading(true)
            const response = await fetch(`${ADMIN_API_URL}/update_profile`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    name: adminData.name,
                    email: adminData.email,
                    phone: adminData.phone,
                    location: adminData.location,
                    bio: adminData.bio,
                }),
            })

            const data = await response.json()
            if (!response.ok) {
                setError(data.message || 'Update failed')
                return
            }

            const updatedProfile = data?.admin || data?.user || data?.data || {}
            const updated = { ...adminData, ...updatedProfile }
            setAdminData(updated)
            localStorage.setItem('adminData', JSON.stringify(updated))
            setIsEditing(false)
            setMessage('Profile updated')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('isAdminLoggedIn')
        localStorage.removeItem('adminData')
        setIsLoggedIn(false)
        setIsEditing(false)
        setAdminData({
            name: '',
            email: '',
            phone: '',
            location: '',
            bio: '',
        })
    }

    const handleUpdatePassword = async (e) => {
        e.preventDefault()
        setError('')
        setMessage('')

        if (!isLoggedIn) {
            setError('Login first')
            return
        }
        if (passwords.newPassword !== passwords.confirmPassword) {
            setError('Passwords do not match')
            return
        }

        try {
            setLoading(true)
            const response = await fetch(`${ADMIN_API_URL}/change_password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    email: adminData.email,
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword,
                }),
            })

            const data = await response.json()
            if (!response.ok) {
                setError(data.message || 'Password update failed')
                return
            }

            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
            setMessage('Password updated')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    if (!isLoggedIn) {
        return (
            <div className="min-h-[85vh] w-full flex justify-center items-center px-5 py-10 text-black dark:text-white flex-col">
                <div className="w-full max-w-md text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-black">
                        {authMode === 'login' ? 'Admin Login.' : 'Admin Signup'}
                    </h1>
                    <p className="mt-3 text-gray-500 dark:text-gray-400">
                        {authMode === 'login'
                            ? 'Log in to view and manage admin account.'
                            : 'Sign up to create your admin account.'}
                    </p>
                </div>

                {authMode === 'login' ? (
                    <form
                        onSubmit={handleLoginSubmit}
                        className="w-full max-w-md rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-5"
                    >
                        {error && <p className="text-red-600 text-sm font-bold text-center">{error}</p>}

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Email Address</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <Mail className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter Your Email"
                                    value={loginData.email}
                                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Password</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <Lock className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="Enter your password"
                                    value={loginData.password}
                                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-gray-500 hover:text-red-600 transition"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-lg bg-purple-600 text-white font-black hover:bg-red-700 transition disabled:opacity-60"
                        >
                            {loading ? 'logging in...' : 'Login'}
                        </button>

                        <p className="text-center text-sm text-gray-500 dark:text-gray-400 pt-2">
                            Don't have an account?{' '}
                            <button
                                type="button"
                                onClick={() => setAuthMode('signup')}
                                className="text-purple-600 font-bold hover:underline"
                            >
                                Signup
                            </button>
                        </p>
                    </form>
                ) : (
                    <form
                        onSubmit={handleSignupSubmit}
                        className="w-full max-w-md rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-5"
                    >
                        {error && <p className="text-red-600 text-sm font-bold text-center">{error}</p>}

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Full Name</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <User className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter your name"
                                    value={signupData.name}
                                    onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Email Address</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <Mail className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type="email"
                                    required
                                    placeholder="Enter your Email"
                                    value={signupData.email}
                                    onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm text-gray-500 block mb-1">Phone</label>
                                <div className="flex items-center gap-2 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                    <Phone className="w-4 h-4 text-purple-600 shrink-0" />
                                    <input
                                        type="tel"
                                        required
                                        placeholder="8512894608"
                                        value={signupData.phone}
                                        onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })}
                                        className="w-full bg-transparent outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm text-gray-500 block mb-1">Location</label>
                                <div className="flex items-center gap-2 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                    <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
                                    <input
                                        type="text"
                                        placeholder="Delhi, India"
                                        value={signupData.location}
                                        onChange={(e) => setSignupData({ ...signupData, location: e.target.value })}
                                        className="w-full bg-transparent outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Admin Code</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <Lock className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type={showAdmin_code ? 'text' : 'password'}
                                    required
                                    placeholder="Enter admin code"
                                    value={signupData.admin_code}
                                    onChange={(e) => setSignupData({ ...signupData, admin_code: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowAdmin_code(!showAdmin_code)}
                                    className="text-gray-500 hover:text-purple-600 transition"
                                >
                                    {showAdmin_code ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Password</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <Lock className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="Create a password"
                                    value={signupData.password}
                                    onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-gray-500 hover:text-purple-600 transition"
                                >
                                    {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="text-sm text-gray-500 block mb-1">Confirm Password</label>
                            <div className="flex items-center gap-3 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                <Lock className="w-5 h-5 text-purple-600 shrink-0" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    placeholder="Confirm your password"
                                    value={signupData.confirmPassword}
                                    onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                                    className="w-full bg-transparent outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-lg bg-purple-600 text-white font-black hover:bg-red-700 transition mt-2 disabled:opacity-60"
                        >
                            {loading ? 'Signing up...' : 'Sign Up'}
                        </button>

                        <p className="text-center text-sm text-gray-500 dark:text-gray-400 pt-2">
                            Already have an account?{' '}
                            <button
                                type="button"
                                onClick={() => setAuthMode('login')}
                                className="text-purple-600 font-bold hover:underline"
                            >
                                Login
                            </button>
                        </p>
                    </form>
                )}
            </div>
        )
    }

    return (
        <div className="min-h-[80vh] w-full flex justify-center items-center px-5 py-10 text-black dark:text-white">
            <div className="w-full max-w-4xl">
                <div className="text-center mb-6">
                    <h1 className="text-4xl md:text-5xl font-black">
                        My <span className="text-red-600">Profile</span>
                    </h1>
                    {error && <p className="text-red-600 text-sm font-bold mt-2">{error}</p>}
                    {message && <p className="text-green-600 text-sm font-bold mt-2">{message}</p>}
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg flex flex-col items-center text-center h-fit">
                        <div className="w-24 h-24 rounded-full bg-zinc-200 dark:bg-zinc-800 border-2 border-red-600 flex items-center justify-center mb-4">
                            <User className="w-10 h-10 text-red-600" />
                        </div>
                        <h2 className="text-2xl font-black">{adminData.name}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{adminData.location}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">{adminData.bio}</p>

                        <button
                            type="button"
                            onClick={() => setIsEditing(!isEditing)}
                            className="mt-6 w-full py-2.5 rounded-lg border border-red-600 text-red-600 font-bold hover:bg-red-600 hover:text-white transition flex items-center justify-center gap-2"
                        >
                            <Edit3 className="w-4 h-4" />
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mt-3 w-full py-2.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 font-bold hover:bg-red-600 hover:text-white transition flex items-center justify-center gap-2"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>

                    <div className="md:col-span-2 space-y-8">
                        <form
                            onSubmit={handleSaveProfile}
                            className="rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-5"
                        >
                            <h2 className="text-2xl font-black">
                                Personal <span className="text-red-600">Details</span>
                            </h2>

                            <div>
                                <label className="text-sm text-gray-500 block mb-1">Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    disabled={!isEditing}
                                    value={adminData.name}
                                    onChange={handleProfileChange}
                                    className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 disabled:opacity-70"
                                />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="text-sm text-gray-500 block mb-1">Email</label>
                                    <div className="flex items-center gap-2 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                        <Mail className="w-4 h-4 text-red-600 shrink-0" />
                                        <input
                                            type="email"
                                            name="email"
                                            disabled={!isEditing}
                                            value={adminData.email}
                                            onChange={handleProfileChange}
                                            className="w-full bg-transparent outline-none disabled:opacity-70"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm text-gray-500 block mb-1">Phone</label>
                                    <div className="flex items-center gap-2 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                        <Phone className="w-4 h-4 text-red-600 shrink-0" />
                                        <input
                                            type="text"
                                            name="phone"
                                            disabled={!isEditing}
                                            value={adminData.phone}
                                            onChange={handleProfileChange}
                                            className="w-full bg-transparent outline-none disabled:opacity-70"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm text-gray-500 block mb-1">Location</label>
                                <div className="flex items-center gap-2 p-3 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800">
                                    <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                                    <input
                                        type="text"
                                        name="location"
                                        disabled={!isEditing}
                                        value={adminData.location}
                                        onChange={handleProfileChange}
                                        className="w-full bg-transparent outline-none disabled:opacity-70"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm text-gray-500 block mb-1">Bio</label>
                                <textarea
                                    rows="3"
                                    name="bio"
                                    disabled={!isEditing}
                                    value={adminData.bio}
                                    onChange={handleProfileChange}
                                    className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 resize-none disabled:opacity-70"
                                />
                            </div>

                            {isEditing && (
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 rounded-lg bg-red-600 text-white font-black hover:bg-red-700 transition flex items-center justify-center gap-2"
                                >
                                    <Save className="w-5 h-5" />
                                    Save Changes
                                </button>
                            )}
                        </form>

                        <form
                            onSubmit={handleUpdatePassword}
                            className="rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-4"
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <Lock className="text-red-600 w-5 h-5" />
                                <h2 className="text-2xl font-black">Change Password</h2>
                            </div>

                            <input
                                type="password"
                                name="currentPassword"
                                placeholder="Current Password"
                                value={passwords.currentPassword}
                                onChange={handlePasswordChange}
                                className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                            />

                            <div className="grid sm:grid-cols-2 gap-4">
                                <input
                                    type="password"
                                    name="newPassword"
                                    placeholder="New Password"
                                    value={passwords.newPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                                />

                                <input
                                    type="password"
                                    name="confirmPassword"
                                    placeholder="Confirm New Password"
                                    value={passwords.confirmPassword}
                                    onChange={handlePasswordChange}
                                    className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-lg bg-red-600 text-white font-black hover:bg-red-700 transition"
                            >
                                Update Password
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminPanel