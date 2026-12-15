import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AdminAuthContext'
import { User, Mail, Phone, MapPin, Edit3, Save, Lock, Eye, EyeOff, LogOut } from 'lucide-react'


const AdminProfile = () => {
    const { admin, isLoggedIn, logout, deleteAccount, updateProfile, updatePassword } = useAuth();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')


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
        if (!isLoggedIn) {
            navigate('/AdminLogin');
            return;
        }
        if (admin) {
            setAdminData({
                name: admin.name || admin.username || '',
                email: admin.email || '',
                phone: admin.phone | '',
                location: admin.location | '',
                bio: admin.bio || ''
            });
        }
    }, [isLoggedIn, admin, navigate])

    const handleLogout = () => {
        setIsEditing(false);
        logout();
        navigate('/AdminLogin')
    };

    const handleDeleteAdmin = async () => {
        setError('');
        setMessage('');

        if (!isLoggedIn) {
            setError('Login first');
            return;
        }

        const confirmed = window.confirm('Are you sure you want to delete your account?');
        if (!confirmed) return;

        setLoading(true);
        const success = await deleteAccount();
        setLoading(false);

        if (success) {
            navigate('/AdminSignup');
        }
    };

    const handleProfileChange = (e) => {
        setAdminData((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }
    const handleUpdateProfile = async (e) => {
        e.preventDefault()
        setError('')
        setMessage('')

        if (!isLoggedIn) {
            setError('Login first')
            return
        }
        setLoading(true);
        const success = await updateProfile(adminData);
        if (success) {
            setMessage('Profile updated')
        }
        setIsEditing(false)
        setLoading(false);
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

        setLoading(true)
        const success = await updatePassword({
            email: adminData.email,
            currentPassword: passwords.currentPassword,
            newPassword: passwords.newPassword,
        });
        setLoading(false)

        if (success) {
            setMessage('Password updated')
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
        }
    }


    return (
        <div className="min-h-[80vh] w-full flex justify-center items-center px-5 py-10 text-black dark:text-white">
            <div className="w-full max-w-4xl">
                <div className="text-center mb-6">
                    <h1 className="text-4xl md:text-5xl font-black">
                        My <span className="text-purple-600">Profile</span>
                    </h1>
                    {error && <p className="text-purple-600 text-sm font-bold mt-2">{error}</p>}
                    {message && <p className="text-green-600 text-sm font-bold mt-2">{message}</p>}
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-1 rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg flex flex-col items-center text-center h-fit">
                        <div className="w-24 h-24 rounded-full bg-zinc-200 dark:bg-zinc-800 border-2 border-purple-600 flex items-center justify-center mb-4">
                            <User className="w-10 h-10 text-purple-600" />
                        </div>
                        <h2 className="text-2xl font-black">{adminData.name}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{adminData.location}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-4">{adminData.bio}</p>

                        <button
                            type="button"
                            onClick={() => setIsEditing(!isEditing)}
                            className="mt-6 w-full py-2.5 rounded-lg border border-purple-600 text-purple-600 font-bold hover:bg-purple-600 hover:text-white transition flex items-center justify-center gap-2"
                        >
                            <Edit3 className="w-4 h-4" />
                            {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                        </button>

                        <button
                            type="button"
                            onClick={handleDeleteAdmin}
                            className="mt-3 w-full py-2.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 font-bold hover:bg-purple-600 hover:text-white transition flex items-center justify-center gap-2"
                        >
                            <LogOut className="w-4 h-4" />
                            Delete Account
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="mt-3 w-full py-2.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 font-bold hover:bg-purple-600 hover:text-white transition flex items-center justify-center gap-2"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>

                    </div>

                    <div className="md:col-span-2 space-y-8">
                        <form
                            onSubmit={handleUpdateProfile}
                            className="rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-5"
                        >
                            <h2 className="text-2xl font-black">
                                Personal <span className="text-purple-600">Details</span>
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
                                        <Mail className="w-4 h-4 text-purple-600 shrink-0" />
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
                                        <Phone className="w-4 h-4 text-purple-600 shrink-0" />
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
                                    <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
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
                                    className="w-full py-3 rounded-lg bg-purple-600 text-white font-black hover:bg-purple-700 transition flex items-center justify-center gap-2"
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
                                <Lock className="text-purple-600 w-5 h-5" />
                                <h2 className="text-2xl font-black">Change Password</h2>
                            </div>

                            <input
                                type="password"
                                name="currentPassword"
                                placeholder="Current Password"
                                value={passwords.currentPassword}
                                onChange={handleUpdatePassword}
                                className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                            />

                            <div className="grid sm:grid-cols-2 gap-4">
                                <input
                                    type="password"
                                    name="newPassword"
                                    placeholder="New Password"
                                    value={passwords.newPassword}
                                    onChange={handleUpdatePassword}
                                    className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                                />

                                <input
                                    type="password"
                                    name="confirmPassword"
                                    placeholder="Confirm New Password"
                                    value={passwords.confirmPassword}
                                    onChange={handleUpdatePassword}
                                    className="w-full p-3 rounded-lg outline-none border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-800"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 rounded-lg bg-purple-600 text-white font-black hover:bg-red-700 transition"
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

export default AdminProfile;