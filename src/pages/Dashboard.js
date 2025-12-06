import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  ShoppingCart,
  Users,
  DollarSign,
  Package,
  Settings,
  LogOut,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Dashboard() {
  const [user, setUser] = useState(null);
  const [tenant, setTenant] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [ordersData, setOrdersData] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Get user
      const userRes = await axios.get(`${API}/auth/me`);
      setUser(userRes.data);

      // Check if user has a tenant
      if (!userRes.data.tenant_id) {
        // No tenant, prompt to create one
        navigate("/settings");
        return;
      }

      // Get tenant
      const tenantRes = await axios.get(`${API}/tenants/${userRes.data.tenant_id}`);
      setTenant(tenantRes.data);

      // Get metrics
      const metricsRes = await axios.get(`${API}/metrics/${userRes.data.tenant_id}`);
      setMetrics(metricsRes.data);

      // Get orders by date
      const ordersDataRes = await axios.get(`${API}/orders/by-date/${userRes.data.tenant_id}`);
      setOrdersData(ordersDataRes.data);

      // Get top customers
      const customersRes = await axios.get(`${API}/customers/top/${userRes.data.tenant_id}?limit=5`);
      setTopCustomers(customersRes.data);

      // Get recent orders
      const ordersRes = await axios.get(`${API}/orders/${userRes.data.tenant_id}?limit=10`);
      setOrders(ordersRes.data.orders);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    if (!user?.tenant_id) return;
    
    setSyncing(true);
    try {
      const res = await axios.post(`${API}/sync/${user.tenant_id}`);
      toast.success(`Synced ${res.data.records_synced} records`);
      loadData();
    } catch (error) {
      toast.error("Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API}/auth/logout`);
      navigate("/login");
    } catch (error) {
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Chart data
  const ordersChartData = {
    labels: ordersData.map((d) => d.date),
    datasets: [
      {
        label: "Orders",
        data: ordersData.map((d) => d.count),
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        tension: 0.4,
      },
    ],
  };

  const revenueChartData = {
    labels: ordersData.map((d) => d.date),
    datasets: [
      {
        label: "Revenue ($)",
        data: ordersData.map((d) => d.revenue),
        backgroundColor: "rgba(99, 102, 241, 0.8)",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                {tenant?.name || "Dashboard"}
              </h1>
              <p className="text-sm text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              data-testid="dashboard-sync-btn"
              variant="outline"
              size="sm"
              onClick={handleSync}
              disabled={syncing}
              className="border-indigo-200 hover:border-indigo-500 hover:bg-indigo-50"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? "Syncing..." : "Sync Data"}
            </Button>
            <Button
              data-testid="dashboard-settings-btn"
              variant="outline"
              size="sm"
              onClick={() => navigate("/settings")}
              className="border-slate-200 hover:border-slate-300"
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button
              data-testid="dashboard-logout-btn"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-slate-600 hover:text-slate-900"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all" data-testid="total-customers-card">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-base font-semibold text-slate-700" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  Total Customers
                </CardTitle>
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900" data-testid="total-customers-value" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                {metrics?.total_customers || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all" data-testid="total-orders-card">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-base font-semibold text-slate-700" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  Total Orders
                </CardTitle>
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900" data-testid="total-orders-value" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                {metrics?.total_orders || 0}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg hover:shadow-xl transition-all" data-testid="total-revenue-card">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-base font-semibold text-slate-700" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  Total Revenue
                </CardTitle>
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900" data-testid="total-revenue-value" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                ${metrics?.total_revenue?.toLocaleString() || 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="bg-white/80 backdrop-blur-sm border border-slate-200">
            <TabsTrigger value="orders" data-testid="orders-tab">Orders Over Time</TabsTrigger>
            <TabsTrigger value="revenue" data-testid="revenue-tab">Revenue</TabsTrigger>
            <TabsTrigger value="customers" data-testid="customers-tab">Top Customers</TabsTrigger>
            <TabsTrigger value="recent" data-testid="recent-orders-tab">Recent Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" data-testid="orders-chart">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Orders Over Time (Last 30 Days)</CardTitle>
                <CardDescription style={{ fontFamily: 'Inter, sans-serif' }}>Daily order count trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <Line
                    data={ordersChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                      },
                      scales: {
                        y: { beginAtZero: true },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="revenue" data-testid="revenue-chart">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Revenue Over Time</CardTitle>
                <CardDescription style={{ fontFamily: 'Inter, sans-serif' }}>Daily revenue breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <Bar
                    data={revenueChartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                      },
                      scales: {
                        y: { beginAtZero: true },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="customers" data-testid="top-customers-list">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Top 5 Customers by Spend</CardTitle>
                <CardDescription style={{ fontFamily: 'Inter, sans-serif' }}>Your highest value customers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topCustomers.map((customer, index) => (
                    <div
                      key={customer.id}
                      data-testid={`top-customer-${index}`}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                          <span className="text-lg font-bold text-indigo-600" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            #{index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                            {customer.first_name} {customer.last_name}
                          </p>
                          <p className="text-sm text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                            {customer.email}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                          ${customer.total_spent.toFixed(2)}
                        </p>
                        <p className="text-sm text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                          {customer.orders_count} orders
                        </p>
                      </div>
                    </div>
                  ))}
                  {topCustomers.length === 0 && (
                    <p className="text-center text-slate-500 py-8" style={{ fontFamily: 'Inter, sans-serif' }}>
                      No customer data yet. Sync your data to see insights.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recent" data-testid="recent-orders-list">
            <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
              <CardHeader>
                <CardTitle style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Recent Orders</CardTitle>
                <CardDescription style={{ fontFamily: 'Inter, sans-serif' }}>Latest order activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orders.map((order, index) => (
                    <div
                      key={order.id}
                      data-testid={`recent-order-${index}`}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all"
                    >
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                          Order {order.order_number}
                        </p>
                        <p className="text-sm text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                          ${order.total_price.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && (
                    <p className="text-center text-slate-500 py-8" style={{ fontFamily: 'Inter, sans-serif' }}>
                      No orders yet. Sync your data to see orders.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default Dashboard;
