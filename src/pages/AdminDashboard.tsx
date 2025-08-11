import React, { useEffect, useState } from 'react';
    import { Link } from 'react-router-dom';
    import { supabase } from '../lib/supabaseClient';
    import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, TooltipProps } from 'recharts';
    import { DollarSign, Package, ShoppingCart, Users, ArrowRight, RefreshCw, AlertTriangle, Wallet } from 'lucide-react';
    import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';

    interface DailySale {
      day: string;
      total_sales: number;
    }

    interface RecentOrder {
      id: string;
      customer_name: string | null;
      total_price: number;
      created_at: string;
      fulfillment_status: string;
    }

    interface DashboardStats {
      totalRevenue: number;
      totalOrderValue: number;
      sales24h: number;
      sales7d: number;
      sales30d: number;
      totalOrders: number;
      statusCounts: {
        Processing: number;
        Shipped: number;
        Delivered: number;
        Cancelled: number;
      };
      recentOrders: RecentOrder[];
      dailySales: DailySale[];
    }

    const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; description?: string }> = ({ title, value, icon, description }) => (
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <div className="text-gray-400">{icon}</div>
        </div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
      </div>
    );

    const CustomTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
      if (active && payload && payload.length) {
        return (
          <div className="bg-white p-3 rounded-lg border shadow-lg">
            <p className="text-sm font-semibold text-gray-800">{new Date(label).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <p className="text-sm text-pink-600 font-medium">{`Sales: $${payload[0].value?.toLocaleString()}`}</p>
          </div>
        );
      }
      return null;
    };

    const AdminDashboard: React.FC = () => {
      const [stats, setStats] = useState<DashboardStats | null>(null);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState<string | null>(null);

      const fetchStats = async () => {
        setLoading(true);
        setError(null);
        try {
          const { data, error } = await supabase.functions.invoke('get-dashboard-stats');
          if (error) throw error;
          if (data.error) throw new Error(data.error);
          setStats(data);
        } catch (err: any) {
          setError(err.message);
          console.error("Error fetching dashboard stats:", err);
        } finally {
          setLoading(false);
        }
      };

      useEffect(() => {
        fetchStats();
      }, []);

      if (loading) {
        return (
          <div className="flex items-center justify-center h-64">
            <RefreshCw className="w-8 h-8 text-gray-500 animate-spin" />
          </div>
        );
      }

      if (error) {
        return (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
            <div className="flex">
              <div className="py-1"><AlertTriangle className="h-5 w-5 text-red-500" /></div>
              <div className="ml-3">
                <h3 className="text-sm font-semibold text-red-800">Error Loading Dashboard</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button onClick={fetchStats} className="mt-2 text-sm font-medium text-red-800 hover:text-red-700">Try again</button>
              </div>
            </div>
          </div>
        );
      }

      if (!stats) return null;

      return (
        <div>
          <div className="flex justify-between items-center mb-6 border-b pb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 font-header">Dashboard</h1>
              <p className="text-gray-600 mt-1">An overview of your shop's performance.</p>
            </div>
            <button onClick={fetchStats} disabled={loading} className="p-2 text-gray-500 hover:bg-gray-100 rounded-full disabled:opacity-50">
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <StatCard title="Total Revenue" value={`$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<DollarSign size={20} />} description="Fulfilled orders" />
            <StatCard title="Total Order Value" value={`$${stats.totalOrderValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<Wallet size={20} />} description="All placed orders" />
            <StatCard title="Sales (30 days)" value={`$${stats.sales30d.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon={<ShoppingCart size={20} />} description={`$${stats.sales7d.toLocaleString()} past 7 days`} />
            <StatCard title="Total Orders" value={stats.totalOrders.toLocaleString()} icon={<Package size={20} />} description={`${stats.statusCounts.Processing} processing`} />
            <StatCard title="Fulfilled" value={stats.statusCounts.Delivered.toLocaleString()} icon={<Users size={20} />} description={`${stats.statusCounts.Shipped} shipped`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white p-6 rounded-lg border shadow-sm">
              <h3 className="text-lg font-semibold text-gray-800 mb-1">Sales Overview</h3>
              <p className="text-sm text-gray-500 mb-4">Last 30 days</p>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={stats.dailySales} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${Number(value) / 1000}k`}
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 105, 180, 0.1)' }} />
                  <Bar dataKey="total_sales" fill="#f472b6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-6 rounded-lg border shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
                <Link to="/admin/orders" className="text-sm font-medium text-pink-600 hover:underline">View all</Link>
              </div>
              <div className="space-y-4">
                {stats.recentOrders.map(order => (
                  <div key={order.id} className="flex items-center">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{order.customer_name || 'N/A'}</p>
                      <p className="text-sm text-gray-500">{order.fulfillment_status}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">+${order.total_price.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">{new Date(order.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
                 {stats.recentOrders.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-8">No recent orders.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    };

    export default AdminDashboard;
