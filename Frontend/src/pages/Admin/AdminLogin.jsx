import { useState } from 'react'
import { useAuth } from '../../context/AdminAuthContext.jsx';

import { Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

const AdminLogin = () => {
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState("")

    const [loginData, setLoginData] = useState({
        email: '',
        password: '',
    })

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLoginSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setMessage('')

        const success = await login({
            email: loginData.email,
            password: loginData.password
        })
        setLoading(false);

        if (success) {
            navigate('/AdminProfile');
        }
    }

    return (
        <div
            id="Auth-Container"
            className="min-h-[85vh] w-full flex justify-center items-center px-5 py-10 text-black dark:text-white"
        >
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-black">Welcome
                        <span className="text-purple-600">Back</span>
                    </h1>
                    <p className="mt-3 text-gray-500 dark:text-gray-400">
                        Log in to view and manage your profile.
                    </p>
                </div>


                <form
                    onSubmit={handleLoginSubmit}
                    className="rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-5"
                >
                    {error && <p className="text-purple-600 text-sm font-bold text-center">{error}</p>}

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
                                className="text-gray-500 hover:text-purple-600 transition"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 rounded-lg bg-purple-600 text-white font-black hover:bg-purple-700 transition mt-2 disabled:opacity-60"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                    <p className="text-center text-sm text-gray-500 dark:text-gray-400 pt-2">
                        Don't have an account?{' '}
                        <Link to="/AdminSignup" className="text-purple-600 font-bold hover:underline">
                            Sign Up
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    )
}

export default AdminLogin;