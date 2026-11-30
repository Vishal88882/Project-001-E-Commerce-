
import React, { useEffect, useMemo, useState } from 'react'
import {
    LayoutDashboard, Package, ShoppingBag, Users, Settings,
    Plus, Search, Pencil, Trash2, X, Menu, LogOut,
    TrendingUp, IndianRupee, ShoppingCart, Boxes,
    ImagePlus, Save, RefreshCw, Eye
} from 'lucide-react'

const API = 'http://localhost:5000/api'

const emptyProduct = {
    name: '',
    category: 'Beauty',
    price: '',
    oldPrice: '',
    rating: '',
    description: '',
    image: '',
    stock: '',
}

const Admin = () => {
    const [isAdmin, setIsAdmin] = useState(false)
    const [loginData, setLoginData] = useState({
        email: '',
        password: ''
    })
    const [activeTab, setActiveTab] = useState('Dashboard')
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [products, setProducts] = useState([])
    const [orders, setOrders] = useState([])
    const [customers, setCustomers] = useState([])
    const [admin, setAdmin] = useState(null)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [search, setSearch] = useState('')

    const [showModal, setShowModal] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [productForm, setProductForm] = useState(emptyProduct)

    const [saving, setSaving] = useState(false)

    const navigation = [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Products', icon: Package },
        { name: 'Orders', icon: ShoppingBag },
        { name: 'Customers', icon: Users },
        { name: 'Settings', icon: Settings },
    ]

    // Fetch admin data
    const fetchData = async () => {
        try {
            setLoading(true)
            setError('')

            const response = await fetch(`${API}/admin/dashboard`, {
                credentials: 'include',
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load admin data')
            }

            if (!data.admin || data.admin.role !== 'admin') {
                throw new Error('Admin access required')
            }

            setAdmin(data.admin)
            setProducts(data.products || [])
            setOrders(data.orders || [])
            setCustomers(data.customers || [])

        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // Product search
    const filteredProducts = useMemo(() => {
        return products.filter(product =>
            `${product.name} ${product.category}`
                .toLowerCase()
                .includes(search.toLowerCase())
        )
    }, [products, search])

    // Open add product form
    const openAddModal = () => {
        setEditingId(null)
        setProductForm(emptyProduct)
        setShowModal(true)
    }

    // Open edit product form
    const openEditModal = (product) => {
        setEditingId(product._id)
        setProductForm({
            ...emptyProduct,
            ...product,
            price: product.price ?? '',
            oldPrice: product.oldPrice ?? '',
            stock: product.stock ?? '',
            rating: product.rating ?? '',
        })
        setShowModal(true)
    }

    // Handle input changes
    const handleFormChange = (e) => {
        const { name, value } = e.target

        setProductForm(prev => ({
            ...prev,
            [name]: value,
        }))
    }
    // login
    const handleAdminLogin = async (e) => {
        e.preventDefault()

        try {
            const response = await fetch(
                'http://localhost:5000/api/admin/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(loginData)
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message)
            }

            setAdmin(data.admin)
            setIsAdmin(true)

        } catch (error) {
            setError(error.message)
        }
    }
    // Save product
    const handleSaveProduct = async (e) => {
        e.preventDefault()

        try {
            setSaving(true)
            setError('')

            const isEditing = Boolean(editingId)

            const response = await fetch(
                isEditing
                    ? `${API}/admin/products/${editingId}`
                    : `${API}/admin/products`,
                {
                    method: isEditing ? 'PUT' : 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...productForm,
                        price: Number(productForm.price),
                        oldPrice: Number(productForm.oldPrice || 0),
                        rating: Number(productForm.rating || 0),
                        stock: Number(productForm.stock),
                    }),
                }
            )

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save product')
            }

            setShowModal(false)
            setProductForm(emptyProduct)
            await fetchData()

        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    // Delete product
    const handleDeleteProduct = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) {
            return
        }

        try {
            const response = await fetch(`${API}/admin/products/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete product')
            }

            await fetchData()

        } catch (err) {
            setError(err.message)
        }
    }

    // Update order status
    const updateOrderStatus = async (id, status) => {
        try {
            const response = await fetch(`${API}/admin/orders/${id}`, {
                method: 'PATCH',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update order')
            }

            await fetchData()

        } catch (err) {
            setError(err.message)
        }
    }

    // Admin logout
    const handleLogout = async () => {
        try {
            await fetch(`${API}/logout`, {
                method: 'POST',
                credentials: 'include',
            })

            window.location.href = '/profile'

        } catch (err) {
            setError('Logout failed')
        }
    }

    const totalRevenue = orders.reduce(
        (total, order) => total + Number(order.totalAmount || 0),
        0
    )

    const stats = [
        {
            title: 'Total Products',
            value: products.length,
            icon: Package,
            color: 'bg-purple-100 text-purple-600',
        },
        {
            title: 'Total Orders',
            value: orders.length,
            icon: ShoppingBag,
            color: 'bg-red-100 text-red-600',
        },
        {
            title: 'Customers',
            value: customers.length,
            icon: Users,
            color: 'bg-blue-100 text-blue-600',
        },
        {
            title: 'Total Revenue',
            value: `₹${totalRevenue.toLocaleString('en-IN')}`,
            icon: IndianRupee,
            color: 'bg-green-100 text-green-600',
        },
    ]

    const inputClass =
        'w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition'

    if (!isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7] p-5">
                <form
                    onSubmit={handleAdminLogin}
                    className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md space-y-5"
                >
                    <h1 className="text-3xl font-black text-center">
                        RA<span className="text-red-600">J</span>
                    </h1>

                    <h2 className="text-xl font-bold text-center">
                        Admin Login
                    </h2>

                    {error && (
                        <p className="text-red-600 text-sm">{error}</p>
                    )}

                    <input
                        type="email"
                        required
                        placeholder="Admin Email"
                        value={loginData.email}
                        onChange={e => setLoginData({
                            ...loginData,
                            email: e.target.value
                        })}
                        className="w-full p-3 border rounded-xl"
                    />

                    <input
                        type="password"
                        required
                        placeholder="Password"
                        value={loginData.password}
                        onChange={e => setLoginData({
                            ...loginData,
                            password: e.target.value
                        })}
                        className="w-full p-3 border rounded-xl"
                    />

                    <button
                        type="submit"
                        className="w-full bg-purple-600 text-white p-3 rounded-xl font-bold"
                    >
                        Login as Admin
                    </button>
                </form>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <RefreshCw className="animate-spin text-purple-600" size={32} />
            </div>
        )
    }

    if (error && !admin) {
        return (
            <div className="min-h-[80vh] flex items-center justify-center p-5">
                <div className="bg-white shadow-lg rounded-2xl p-8 text-center max-w-md w-full">
                    <LockIcon />
                    <h2 className="text-2xl font-black mt-4">Access Denied</h2>
                    <p className="text-gray-500 mt-2">{error}</p>
                    <button
                        onClick={() => window.location.href = '/profile'}
                        className="mt-6 bg-purple-600 text-white px-6 py-3 rounded-xl font-bold"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#f5f5f7] text-black">

            {/* Mobile Header */}
            <header className="lg:hidden bg-white p-4 flex items-center justify-between border-b">
                <h1 className="text-2xl font-black">
                    RA<span className="text-red-600">J</span>
                    <span className="text-purple-600 text-sm ml-2">ADMIN</span>
                </h1>

                <button onClick={() => setSidebarOpen(!sidebarOpen)}>
                    <Menu size={26} />
                </button>
            </header>

            <div className="flex min-h-screen">

                {/* Sidebar */}
                <aside className={`
          fixed lg:sticky top-0 left-0 z-40
          h-screen w-64 bg-white border-r
          flex flex-col transition-transform
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
        `}>

                    <div className="p-7 border-b">
                        <h1 className="text-3xl font-black">
                            MA<span className="text-red-600">RT</span>
                        </h1>
                        <p className="text-xs font-bold text-purple-600 tracking-widest mt-1">
                            ADMIN PANEL
                        </p>
                    </div>

                    <div className="p-5">
                        <p className="text-xs text-gray-400 font-bold uppercase mb-4">
                            Main Menu
                        </p>

                        <nav className="space-y-2">
                            {navigation.map(item => {
                                const Icon = item.icon

                                return (
                                    <button
                                        key={item.name}
                                        onClick={() => {
                                            setActiveTab(item.name)
                                            setSidebarOpen(false)
                                            setSearch('')
                                        }}
                                        className={`
                      w-full flex items-center gap-3 p-3 rounded-xl
                      font-bold transition
                      ${activeTab === item.name
                                                ? 'bg-purple-600 text-white shadow-lg shadow-purple-200'
                                                : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                                            }
                    `}
                                    >
                                        <Icon size={20} />
                                        {item.name}
                                    </button>
                                )
                            })}
                        </nav>
                    </div>

                    <div className="mt-auto p-5 border-t">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-black">
                                {admin?.name?.charAt(0) || 'A'}
                            </div>

                            <div className="min-w-0">
                                <p className="font-bold truncate">
                                    {admin?.name || 'Administrator'}
                                </p>
                                <p className="text-xs text-gray-400">Administrator</p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 text-red-600 font-bold p-3 hover:bg-red-50 rounded-xl w-full"
                        >
                            <LogOut size={19} />
                            Logout
                        </button>
                    </div>
                </aside>

                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/40 z-30 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 min-w-0 p-4 md:p-7 lg:p-9">

                    {/* Top Bar */}
                    <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
                        <div>
                            <p className="text-sm text-gray-400 font-semibold">
                                MEGA STORE / ADMIN
                            </p>
                            <h2 className="text-3xl font-black mt-1">
                                {activeTab === 'Dashboard' ? (
                                    <>Admin <span className="text-purple-600">Dashboard</span></>
                                ) : (
                                    <span className="text-purple-600">{activeTab}</span>
                                )}
                            </h2>
                        </div>

                        <button
                            onClick={fetchData}
                            className="flex items-center gap-2 px-4 py-3 bg-white rounded-xl border font-bold hover:border-purple-500 transition"
                        >
                            <RefreshCw size={17} />
                            Refresh
                        </button>
                    </div>

                    {error && (
                        <div className="mb-5 bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl">
                            {error}
                            <button onClick={() => setError('')} className="float-right">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {/* Dashboard */}
                    {activeTab === 'Dashboard' && (
                        <div className="space-y-8">

                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                                {stats.map((stat, index) => {
                                    const Icon = stat.icon

                                    return (
                                        <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="text-sm text-gray-500 font-semibold">
                                                        {stat.title}
                                                    </p>
                                                    <h3 className="text-2xl font-black mt-3">
                                                        {stat.value}
                                                    </h3>
                                                </div>

                                                <div className={`p-4 rounded-xl ${stat.color}`}>
                                                    <Icon size={25} />
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>

                            {/* Quick Actions */}
                            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xl font-black mb-5">Quick Actions</h3>

                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <button
                                        onClick={openAddModal}
                                        className="flex items-center gap-3 p-5 rounded-xl border border-purple-200 hover:bg-purple-50 text-purple-600 font-bold transition"
                                    >
                                        <Plus size={22} />
                                        Add New Product
                                    </button>

                                    <button
                                        onClick={() => setActiveTab('Products')}
                                        className="flex items-center gap-3 p-5 rounded-xl border hover:bg-gray-50 font-bold transition"
                                    >
                                        <Boxes size={22} />
                                        Manage Products
                                    </button>

                                    <button
                                        onClick={() => setActiveTab('Orders')}
                                        className="flex items-center gap-3 p-5 rounded-xl border hover:bg-gray-50 font-bold transition"
                                    >
                                        <ShoppingCart size={22} />
                                        Manage Orders
                                    </button>
                                </div>
                            </section>

                            {/* Recent Orders */}
                            <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-xl font-black mb-5">Recent Orders</h3>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left min-w-[550px]">
                                        <thead>
                                            <tr className="text-sm text-gray-400 border-b">
                                                <th className="p-3">Order ID</th>
                                                <th className="p-3">Customer</th>
                                                <th className="p-3">Amount</th>
                                                <th className="p-3">Status</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {orders.slice(0, 5).map(order => (
                                                <tr key={order._id} className="border-b last:border-0">
                                                    <td className="p-3 font-bold">
                                                        #{order._id?.slice(-6)}
                                                    </td>
                                                    <td className="p-3">
                                                        {order.customerName || order.user?.name || 'Customer'}
                                                    </td>
                                                    <td className="p-3 font-bold">
                                                        ₹{order.totalAmount}
                                                    </td>
                                                    <td className="p-3">
                                                        <span className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-xs font-bold">
                                                            {order.status || 'Pending'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}

                                            {orders.length === 0 && (
                                                <tr>
                                                    <td colSpan="4" className="p-8 text-center text-gray-400">
                                                        No orders available.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* Products */}
                    {activeTab === 'Products' && (
                        <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm border border-gray-100">

                            <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
                                <div>
                                    <h3 className="text-xl font-black">All Products</h3>
                                    <p className="text-sm text-gray-400 mt-1">
                                        Manage your store inventory
                                    </p>
                                </div>

                                <button
                                    onClick={openAddModal}
                                    className="flex items-center gap-2 bg-purple-600 text-white px-5 py-3 rounded-xl font-bold hover:bg-purple-700 transition"
                                >
                                    <Plus size={19} />
                                    Add Product
                                </button>
                            </div>

                            <div className="relative mb-6 max-w-md">
                                <Search className="absolute left-4 top-3.5 text-gray-400" size={19} />
                                <input
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    placeholder="Search products..."
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-xl outline-none border focus:border-purple-500"
                                />
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[700px] text-left">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-500 text-sm">
                                            <th className="p-4 rounded-l-xl">Product</th>
                                            <th className="p-4">Category</th>
                                            <th className="p-4">Price</th>
                                            <th className="p-4">Stock</th>
                                            <th className="p-4 rounded-r-xl">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredProducts.map(product => (
                                            <tr key={product._id} className="border-b last:border-0 hover:bg-gray-50">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={product.image || 'https://placehold.co/60x60?text=Product'}
                                                            alt={product.name}
                                                            className="w-12 h-12 rounded-lg object-contain border bg-white"
                                                        />
                                                        <span className="font-bold">{product.name}</span>
                                                    </div>
                                                </td>

                                                <td className="p-4 text-gray-500">
                                                    {product.category}
                                                </td>

                                                <td className="p-4 font-bold">
                                                    ₹{product.price}
                                                </td>

                                                <td className="p-4">
                                                    <span className={`font-bold ${Number(product.stock) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {product.stock ?? 0}
                                                    </span>
                                                </td>

                                                <td className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            onClick={() => openEditModal(product)}
                                                            className="p-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100"
                                                            title="Edit"
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() => handleDeleteProduct(product._id)}
                                                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={17} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}

                                        {filteredProducts.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="p-10 text-center text-gray-400">
                                                    No products found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}

                    {/* Orders */}
                    {activeTab === 'Orders' && (
                        <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">
                            <h3 className="text-xl font-black mb-6">Manage Orders</h3>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[650px] text-left">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-500 text-sm">
                                            <th className="p-4">Order ID</th>
                                            <th className="p-4">Customer</th>
                                            <th className="p-4">Amount</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4">Update Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {orders.map(order => (
                                            <tr key={order._id} className="border-b">
                                                <td className="p-4 font-bold">
                                                    #{order._id?.slice(-6)}
                                                </td>
                                                <td className="p-4">
                                                    {order.customerName || order.user?.name || 'Customer'}
                                                </td>
                                                <td className="p-4 font-bold">
                                                    ₹{order.totalAmount}
                                                </td>
                                                <td className="p-4">{order.status}</td>
                                                <td className="p-4">
                                                    <select
                                                        value={order.status || 'Pending'}
                                                        onChange={e => updateOrderStatus(order._id, e.target.value)}
                                                        className="border rounded-lg p-2 outline-none focus:border-purple-500"
                                                    >
                                                        <option>Pending</option>
                                                        <option>Processing</option>
                                                        <option>Shipped</option>
                                                        <option>Delivered</option>
                                                        <option>Cancelled</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}

                                        {orders.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="p-8 text-center text-gray-400">
                                                    No orders found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}

                    {/* Customers */}
                    {activeTab === 'Customers' && (
                        <section className="bg-white rounded-2xl p-5 md:p-7 shadow-sm">
                            <h3 className="text-xl font-black mb-6">Registered Customers</h3>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[550px] text-left">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-500 text-sm">
                                            <th className="p-4">Name</th>
                                            <th className="p-4">Email</th>
                                            <th className="p-4">Phone</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {customers.map(customer => (
                                            <tr key={customer._id} className="border-b">
                                                <td className="p-4 font-bold">{customer.name}</td>
                                                <td className="p-4">{customer.email}</td>
                                                <td className="p-4">{customer.phone || 'N/A'}</td>
                                            </tr>
                                        ))}

                                        {customers.length === 0 && (
                                            <tr>
                                                <td colSpan="3" className="p-8 text-center text-gray-400">
                                                    No customers found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}

                    {/* Settings */}
                    {activeTab === 'Settings' && (
                        <section className="bg-white rounded-2xl p-7 shadow-sm max-w-2xl">
                            <h3 className="text-xl font-black mb-6">Admin Account</h3>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm text-gray-500 mb-2">Admin Name</label>
                                    <input
                                        readOnly
                                        value={admin?.name || ''}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-500 mb-2">Admin Email</label>
                                    <input
                                        readOnly
                                        value={admin?.email || ''}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-gray-500 mb-2">Role</label>
                                    <input
                                        readOnly
                                        value="Administrator"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleLogout}
                                className="mt-7 bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2"
                            >
                                <LogOut size={18} />
                                Logout
                            </button>
                        </section>
                    )}

                </main>
            </div>

            {/* Add/Edit Product Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">

                        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                            <div>
                                <h3 className="text-2xl font-black">
                                    {editingId ? 'Edit' : 'Add'} <span className="text-purple-600">Product</span>
                                </h3>
                                <p className="text-sm text-gray-400 mt-1">
                                    Enter product information below
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveProduct} className="p-6 space-y-5">

                            <div>
                                <label className="block text-sm font-bold mb-2">Product Name</label>
                                <input
                                    name="name"
                                    required
                                    value={productForm.name}
                                    onChange={handleFormChange}
                                    placeholder="Enter product name"
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Category</label>
                                    <select
                                        name="category"
                                        value={productForm.category}
                                        onChange={handleFormChange}
                                        className={inputClass}
                                    >
                                        {[
                                            'Beauty', 'Fragrances', 'Furniture', 'Groceries',
                                            'Home-Decoration', 'Kitchen-Accessories', 'Laptops',
                                            'Mens-Shirts', 'Mens-Shoes', 'Mens-Watches',
                                            'Mobile-Accessories', 'Motorcycle', 'Skin-Care',
                                            'Smartphones', 'Sports-Accessories', 'Sunglasses',
                                            'Tablets', 'Tops', 'Vehicle', 'Womens-Bags',
                                            'Womens-Dresses'
                                        ].map(category => (
                                            <option key={category} value={category}>
                                                {category}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">Stock Quantity</label>
                                    <input
                                        type="number"
                                        name="stock"
                                        min="0"
                                        required
                                        value={productForm.stock}
                                        onChange={handleFormChange}
                                        placeholder="Available stock"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-5">
                                <div>
                                    <label className="block text-sm font-bold mb-2">Price (₹)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={productForm.price}
                                        onChange={handleFormChange}
                                        placeholder="999"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">Old Price (₹)</label>
                                    <input
                                        type="number"
                                        name="oldPrice"
                                        min="0"
                                        value={productForm.oldPrice}
                                        onChange={handleFormChange}
                                        placeholder="1299"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold mb-2">Rating</label>
                                    <input
                                        type="number"
                                        name="rating"
                                        min="0"
                                        max="5"
                                        step="0.1"
                                        value={productForm.rating}
                                        onChange={handleFormChange}
                                        placeholder="4.5"
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2">Product Image URL</label>
                                <div className="relative">
                                    <ImagePlus className="absolute left-3 top-3.5 text-purple-600" size={20} />
                                    <input
                                        type="url"
                                        name="image"
                                        required
                                        value={productForm.image}
                                        onChange={handleFormChange}
                                        placeholder="https://example.com/product.jpg"
                                        className={`${inputClass} pl-11`}
                                    />
                                </div>

                                {productForm.image && (
                                    <img
                                        src={productForm.image}
                                        alt="Preview"
                                        className="mt-3 w-24 h-24 object-contain border rounded-xl p-2"
                                    />
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold mb-2">Description</label>
                                <textarea
                                    name="description"
                                    rows="4"
                                    value={productForm.description}
                                    onChange={handleFormChange}
                                    placeholder="Write product description..."
                                    className={`${inputClass} resize-none`}
                                />
                            </div>

                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-3 rounded-xl border font-bold hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-3 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    <Save size={18} />
                                    {saving ? 'Saving...' : editingId ? 'Update Product' : 'Save Product'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    )
}

const LockIcon = () => (
    <div className="mx-auto w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
        <LogOut size={30} />
    </div>
)

export default Admin
