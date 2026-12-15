
import { Route, Routes } from 'react-router-dom'
import Home from './pages/User/Home'
import Products from './pages/User/Products'
import About from './pages/User/About'
import Contact from './pages/User/Contact'
import Cart from './pages/User/Cart'
import AdminProfile from './pages/Admin/AdminProfile'
import AdminLogin from './pages/Admin/AdminLogin'
import AdminSignup from './pages/Admin/AdminSignup'
import Profile from './pages/User/Profile'
import Signup from './pages/User/Signup'
import Login from './pages/User/Login'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import NotFound from './pages/User/NotFound'
import ProductsDetails from './pages/User/ProductsDetails'
import { Toaster } from 'sonner'
import Wishlist from './pages/User/Wishlist'
import Help from './pages/User/Help'
import Return from './pages/User/Return'
import ShippingDetails from './pages/User/ShippingDetails'

const App = () => {
  return (
    <div className='bg-gray-200  min-h-screen w-full mt-0 ml-0 text-red-500 dark:bg-black dark:text-white' id="Main-Container">
      <Navbar />
      <Toaster
        position="top-center"
        richColors
        closeButton
        duration={2000}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/adminprofile" element={<AdminProfile />} />
        <Route path="/adminlogin" element={<AdminLogin />} />
        <Route path="/adminsignup" element={<AdminSignup />} />
        <Route path="/products" element={<Products />} />
        <Route path="/about" element={< About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/products/:id" element={<ProductsDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/helpcenter" element={<Help />} />
        <Route path="/returns" element={<Return />} />
        <Route path="/shippingdetails" element={<ShippingDetails />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App