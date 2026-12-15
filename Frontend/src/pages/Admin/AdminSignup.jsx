import { useState } from 'react'
import { useAuth } from '../../context/AdminAuthContext';
import { User, Mail, Phone, MapPin, Lock, Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

const AdminSignup = () => {

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showAdminCode, setShowAdminCode] = useState(false)
  const [message, setMessage] = useState("")


  const [signupData, setSignupData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    password: '',
    confirmPassword: '',
    admin_code: ''
  })

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSignupSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (signupData.password !== signupData.confirmPassword) {
      setError("Password doesn't match")
      return
    }

    const success = await signup({
      name: signupData.name,
      email: signupData.email,
      phone: signupData.phone,
      location: signupData.location,
      password: signupData.password,
      admin_code: signupData.admin_code
    })

    setLoading(false);

    if (success) {
      navigate('/AdminProfile');
    }

  }

  return (
    <> <div
      id="Auth-Container"
      className="min-h-[85vh] w-full flex justify-center items-center px-5 py-10 text-black dark:text-white"
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-black">Create
            <span className="text-purple-600"> Account</span>
          </h1>
          <p className="mt-3 text-gray-500 dark:text-gray-400">
            Sign up to create and manage your profile.
          </p>
        </div>
        <form
          onSubmit={handleSignupSubmit}
          className="rounded-2xl p-8 bg-zinc-100 dark:bg-zinc-900 shadow-lg space-y-5"
        >
          {error && <p className="text-purple-600 text-sm font-bold text-center">{error}</p>}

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
                type={showAdminCode ? 'text' : 'password'}
                required
                placeholder="Enter Your password"
                value={signupData.admin_code}
                onChange={(e) => setSignupData({ ...signupData, admin_code: e.target.value })}
                className="w-full bg-transparent outline-none"
              />
              <button
                type="button"
                onClick={() => setShowAdminCode(!showAdminCode)}
                className="text-gray-500 hover:text-purple-600 transition"
              >
                {showAdminCode ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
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
            className="w-full py-3 rounded-lg bg-purple-600 text-white font-black hover:bg-purple-700 transition mt-2 disabled:opacity-60"
          >
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 pt-2">
            Already have an account?{' '}
            <Link to='/AdminLogin' className="text-purple-600 font-bold hover:underline">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
    </>)
}

export default AdminSignup;