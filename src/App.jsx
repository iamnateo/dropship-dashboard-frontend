import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Store, Package, DollarSign, Globe, ShoppingCart, AlertCircle, RefreshCw, Plus, Settings, Zap } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const DropshippingDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stores, setStores] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);
  const [newStore, setNewStore] = useState({
    name: '',
    platform: 'WooCommerce',
    storeUrl: '',
    apiKey: '',
    apiSecret: '',
    region: 'Philippines'
  });

  // Auto-refresh every 30 seconds
  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [storesRes, ordersRes, productsRes] = await Promise.all([
        fetch(`${API_URL}/api/stores`).catch(() => ({ json: () => [] })),
        fetch(`${API_URL}/api/orders`).catch(() => ({ json: () => [] })),
        fetch(`${API_URL}/api/products`).catch(() => ({ json: () => [] }))
      ]);

      setStores(await storesRes.json() || getMockStores());
      setOrders(await ordersRes.json() || getMockOrders());
      setProducts(await productsRes.json() || getMockProducts());
      setConnectionStatus('connected');
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching data:', error);
      setConnectionStatus('offline');
      // Load mock data if offline
      setStores(getMockStores());
      setOrders(getMockOrders());
      setProducts(getMockProducts());
    }
    setLoading(false);
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/api/stores`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newStore)
      });

      if (response.ok) {
        const addedStore = await response.json();
        setStores([...stores, addedStore]);
        setShowAddStoreModal(false);
        setNewStore({
          name: '',
          platform: 'WooCommerce',
          storeUrl: '',
          apiKey: '',
          apiSecret: '',
          region: 'Philippines'
        });
        alert('✅ Store added successfully!');
      } else {
        alert('❌ Failed to add store. Please check your details.');
      }
    } catch (error) {
      console.error('Error adding store:', error);
      alert('❌ Error connecting to backend. Make sure it\'s running!');
    }
    
    setLoading(false);
  };

  // Mock data fallbacks
  const getMockStores = () => [
    { id: 1, name: 'TechGadgets PH', platform: 'WooCommerce', region: 'Philippines', status: 'active', revenue: 0, orders: 0 },
    { id: 2, name: 'FitLife USA', platform: 'Shopify', region: 'North America', status: 'pending', revenue: 0, orders: 0 },
  ];

  const getMockOrders = () => [
    { id: 'DEMO-001', store: 'Demo Store', product: 'Sample Product', customer: 'Test Customer', amount: 29.99, status: 'Demo', region: 'N/A' }
  ];

  const getMockProducts = () => [
    { id: 1, name: 'Wireless Earbuds Pro', category: 'Electronics', trend: 95, cost: 8.50, suggestedPrice: 29.99, margin: 71.7, demand: 'High', supplier: 'CJDropshipping' },
    { id: 2, name: 'Smart Watch Fitness Tracker', category: 'Fitness', trend: 92, cost: 12.00, suggestedPrice: 49.99, margin: 76.0, demand: 'Very High', supplier: 'CJDropshipping' },
    { id: 3, name: 'LED Face Mask', category: 'Beauty', trend: 88, cost: 15.00, suggestedPrice: 59.99, margin: 75.0, demand: 'High', supplier: 'CJDropshipping' },
    { id: 4, name: 'Pet GPS Collar', category: 'Pets', trend: 85, cost: 18.50, suggestedPrice: 69.99, margin: 73.6, demand: 'Medium', supplier: 'CJDropshipping' },
    { id: 5, name: 'Portable Blender', category: 'Fitness', trend: 83, cost: 9.50, suggestedPrice: 34.99, margin: 72.8, demand: 'High', supplier: 'CJDropshipping' },
    { id: 6, name: 'Phone Gimbal Stabilizer', category: 'Electronics', trend: 81, cost: 22.00, suggestedPrice: 89.99, margin: 75.5, demand: 'Medium', supplier: 'CJDropshipping' },
    { id: 7, name: 'Resistance Bands Set', category: 'Fitness', trend: 79, cost: 5.50, suggestedPrice: 24.99, margin: 78.0, demand: 'Very High', supplier: 'CJDropshipping' },
    { id: 8, name: 'Smart Pet Feeder', category: 'Pets', trend: 77, cost: 28.00, suggestedPrice: 99.99, margin: 72.0, demand: 'Medium', supplier: 'CJDropshipping' },
  ];

  const marketTrends = [
    { month: 'Sep', electronics: 4200, fitness: 3100, pets: 2800, beauty: 3500 },
    { month: 'Oct', electronics: 4800, fitness: 3400, pets: 3200, beauty: 3800 },
    { month: 'Nov', electronics: 5200, fitness: 3800, pets: 3600, beauty: 4200 },
    { month: 'Dec', electronics: 6100, fitness: 4200, pets: 4100, beauty: 4900 },
    { month: 'Jan', electronics: 5500, fitness: 5100, pets: 3800, beauty: 4400 },
    { month: 'Feb', electronics: 5800, fitness: 5400, pets: 4200, beauty: 4600 },
  ];

  const totalRevenue = stores.reduce((sum, store) => sum + (store.revenue || 0), 0);
  const totalOrders = stores.reduce((sum, store) => sum + (store.orders || 0), 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const regionalData = stores.map(store => ({
    name: store.region,
    value: store.revenue || 0,
    color: store.region === 'North America' ? '#3b82f6' : store.region === 'Philippines' ? '#10b981' : '#f59e0b'
  }));

  const StatCard = ({ icon: Icon, label, value, subtext, color, badge }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4 hover:shadow-lg transition-shadow" style={{ borderColor: color }}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-gray-500 text-sm font-medium">{label}</p>
            {badge && <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full">{badge}</span>}
          </div>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtext && <p className="text-sm text-gray-400 mt-1">{subtext}</p>}
        </div>
        <Icon className="w-10 h-10 flex-shrink-0" style={{ color }} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <Store className="w-8 h-8 text-blue-600" />
              Dropship Command Center
            </h1>
            <p className="text-gray-500 mt-1">FREE Multi-Store Management • Always Online</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg shadow-sm">
              <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-gray-600">{connectionStatus === 'connected' ? 'Live' : 'Demo Mode'}</span>
            </div>
            <button 
              onClick={fetchAllData}
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-2">Last updated: {lastUpdate.toLocaleTimeString()}</p>
      </div>

      {/* Alert Banner */}
      <div className="mb-6 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-lg p-4">
        <div className="flex items-start gap-3">
          <Zap className="w-6 h-6 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-bold text-lg">🚀 Ready to Launch Your Empire!</h3>
            <p className="text-sm text-blue-100 mt-1">
              This dashboard runs 24/7 in the cloud (FREE). Connect your stores to see real-time data. 
              Start with WooCommerce (100% free) or Shopify ($1/month trial).
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="flex overflow-x-auto">
          {['overview', 'trends', 'products', 'orders', 'stores'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium capitalize transition whitespace-nowrap ${
                activeTab === tab 
                  ? 'border-b-2 border-blue-600 text-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <StatCard 
              icon={DollarSign} 
              label="Total Revenue" 
              value={`₱${totalRevenue.toLocaleString()}`}
              subtext="Across all stores"
              color="#10b981"
              badge={totalRevenue > 0 ? "Active" : "Ready"}
            />
            <StatCard 
              icon={ShoppingCart} 
              label="Total Orders" 
              value={totalOrders}
              subtext="Last 30 days"
              color="#3b82f6"
            />
            <StatCard 
              icon={Store} 
              label="Active Stores" 
              value={stores.filter(s => s.status === 'active').length}
              subtext={`${stores.length} total stores`}
              color="#f59e0b"
            />
            <StatCard 
              icon={Package} 
              label="Avg Order Value" 
              value={avgOrderValue > 0 ? `₱${avgOrderValue.toFixed(2)}` : '₱0.00'}
              subtext="Per transaction"
              color="#8b5cf6"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue by Region */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-600" />
                Revenue by Region
              </h2>
              {totalRevenue > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={regionalData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {regionalData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <Globe className="w-16 h-16 mx-auto mb-3 opacity-30" />
                    <p>Connect stores to see regional data</p>
                  </div>
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {orders.length > 0 ? orders.slice(0, 5).map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{order.id}</p>
                      <p className="text-sm text-gray-500 truncate">{order.product}</p>
                      <p className="text-xs text-gray-400">{order.store} • {order.region}</p>
                    </div>
                    <div className="text-right ml-3">
                      <p className="font-bold text-green-600">₱{order.amount}</p>
                      <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                        order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'Demo' ? 'bg-purple-100 text-purple-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8 text-gray-400">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No orders yet - connect your stores!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Market Trends Tab */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              Market Trends Analysis (Last 6 Months)
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={marketTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="electronics" stroke="#3b82f6" strokeWidth={2} name="Electronics" />
                <Line type="monotone" dataKey="fitness" stroke="#10b981" strokeWidth={2} name="Fitness" />
                <Line type="monotone" dataKey="pets" stroke="#f59e0b" strokeWidth={2} name="Pets" />
                <Line type="monotone" dataKey="beauty" stroke="#ec4899" strokeWidth={2} name="Beauty" />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">Electronics</p>
                <p className="text-lg font-bold text-blue-600">↑ 38%</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-gray-600">Fitness</p>
                <p className="text-lg font-bold text-green-600">↑ 74%</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-sm text-gray-600">Pets</p>
                <p className="text-lg font-bold text-orange-600">↑ 50%</p>
              </div>
              <div className="p-3 bg-pink-50 rounded-lg">
                <p className="text-sm text-gray-600">Beauty</p>
                <p className="text-lg font-bold text-pink-600">↑ 31%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Trending Products - High Profit Margin
              </h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Product</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Category</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Trend</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Cost</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Sell Price</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Margin</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Demand</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {products.map(product => (
                    <tr key={product.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-3 font-medium">{product.name}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                          {product.category}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full" 
                              style={{ width: `${product.trend}%` }}
                            />
                          </div>
                          <span className="text-sm font-semibold">{product.trend}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">₱{(product.cost * 58).toFixed(2)}</td>
                      <td className="px-4 py-3 font-semibold text-green-600">₱{(product.suggestedPrice * 58).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                          {product.margin.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          product.demand === 'Very High' ? 'bg-red-100 text-red-700' :
                          product.demand === 'High' ? 'bg-orange-100 text-orange-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {product.demand}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-blue-900">💡 Profit Margin Calculator</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Products selected for: High trending scores (75+), profit margins above 70%, 
                    free suppliers (CJDropshipping - pay only when customer pays you!). Prices in PHP.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Order Management</h2>
            <div className="space-y-4">
              {orders.length > 0 ? orders.map(order => (
                <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <span className="font-bold text-lg">{order.id}</span>
                        <span className={`px-3 py-1 rounded-full text-sm ${
                          order.status === 'Delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'Demo' ? 'bg-purple-100 text-purple-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-gray-700 font-medium">{order.product}</p>
                      <p className="text-sm text-gray-500">Customer: {order.customer} • {order.region}</p>
                      <p className="text-xs text-gray-400 mt-1">Store: {order.store}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">₱{order.amount}</p>
                      <button className="mt-2 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12 text-gray-400">
                  <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">No orders yet</p>
                  <p className="text-sm mt-2">Connect your stores to start tracking orders automatically</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stores Tab */}
      {activeTab === 'stores' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stores.map(store => (
              <div key={store.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold truncate">{store.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    store.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {store.status}
                  </span>
                </div>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600">Platform: <span className="font-semibold">{store.platform}</span></p>
                  <p className="text-sm text-gray-600">Region: <span className="font-semibold">{store.region}</span></p>
                  <p className="text-sm text-gray-600">Orders: <span className="font-semibold">{store.orders}</span></p>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">Revenue</p>
                  <p className="text-2xl font-bold text-green-600">₱{(store.revenue || 0).toLocaleString()}</p>
                </div>
                <button className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex items-center justify-center gap-2">
                  <Settings className="w-4 h-4" />
                  Manage Store
                </button>
              </div>
            ))}
            
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow p-6 border-2 border-dashed border-blue-300 flex items-center justify-center">
              <div className="text-center">
                <Plus className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-700 mb-2">Add New Store</h3>
                <p className="text-sm text-gray-600 mb-4">Connect WooCommerce or Shopify</p>
                <button 
                  onClick={() => setShowAddStoreModal(true)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  + Connect Store
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold mb-3">Quick Setup Guide</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-green-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">1</div>
                <div>
                  <p className="font-medium text-green-900">Create FREE WooCommerce Store</p>
                  <p className="text-sm text-green-700">Use WordPress.com free plan or local hosting</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">2</div>
                <div>
                  <p className="font-medium text-blue-900">Connect CJDropshipping</p>
                  <p className="text-sm text-blue-700">100% free - pay only when customers pay you</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
                <div className="w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">3</div>
                <div>
                  <p className="font-medium text-purple-900">Add API Credentials Here</p>
                  <p className="text-sm text-purple-700">Dashboard auto-syncs 24/7 in the cloud</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Store Modal */}
      {showAddStoreModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Connect Your Store</h2>
                <button 
                  onClick={() => setShowAddStoreModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddStore} className="space-y-4">
                {/* Store Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStore.name}
                    onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                    placeholder="My Awesome Store"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Platform */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Platform *
                  </label>
                  <select
                    value={newStore.platform}
                    onChange={(e) => setNewStore({...newStore, platform: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="WooCommerce">WooCommerce (FREE)</option>
                    <option value="Shopify">Shopify ($1/month)</option>
                  </select>
                </div>

                {/* Region */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Region *
                  </label>
                  <select
                    value={newStore.region}
                    onChange={(e) => setNewStore({...newStore, region: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="Philippines">Philippines</option>
                    <option value="North America">North America</option>
                    <option value="Global">Global</option>
                  </select>
                </div>

                {/* Store URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Store URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={newStore.storeUrl}
                    onChange={(e) => setNewStore({...newStore, storeUrl: e.target.value})}
                    placeholder={newStore.platform === 'Shopify' ? 'yourstore.myshopify.com' : 'https://yourstore.com'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {newStore.platform === 'Shopify' 
                      ? 'Your Shopify store URL (e.g., mystore.myshopify.com)'
                      : 'Your WordPress/WooCommerce site URL (e.g., https://mystore.com)'}
                  </p>
                </div>

                {/* API Key */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    API Key (Consumer Key) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStore.apiKey}
                    onChange={(e) => setNewStore({...newStore, apiKey: e.target.value})}
                    placeholder={newStore.platform === 'Shopify' ? 'Shopify API Key' : 'ck_xxxxxxxxxxxx'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  />
                </div>

                {/* API Secret */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    API Secret (Consumer Secret) *
                  </label>
                  <input
                    type="password"
                    required
                    value={newStore.apiSecret}
                    onChange={(e) => setNewStore({...newStore, apiSecret: e.target.value})}
                    placeholder={newStore.platform === 'Shopify' ? 'Shopify API Secret' : 'cs_xxxxxxxxxxxx'}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  />
                </div>

                {/* Help Section */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-blue-900 mb-2">
                    📖 How to get API credentials:
                  </p>
                  {newStore.platform === 'WooCommerce' ? (
                    <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                      <li>Go to WooCommerce → Settings → Advanced → REST API</li>
                      <li>Click "Add key"</li>
                      <li>Give it a description (e.g., "Dashboard")</li>
                      <li>Permissions: Read/Write</li>
                      <li>Click "Generate API key"</li>
                      <li>Copy the Consumer key and Consumer secret</li>
                    </ul>
                  ) : (
                    <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                      <li>Go to Shopify Admin → Apps → Develop apps</li>
                      <li>Create a custom app</li>
                      <li>Configure Admin API scopes (read/write orders, products)</li>
                      <li>Install app and reveal API credentials</li>
                      <li>Copy API key and API secret password</li>
                    </ul>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddStoreModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Connecting...' : 'Connect Store'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DropshippingDashboard;