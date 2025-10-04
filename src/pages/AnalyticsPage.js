import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { TrendingUp, BarChart3, Activity } from 'lucide-react';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import { useEffect, useState } from 'react';
import { BASE_URL } from '../baseurl';

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="500"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  useEffect(() => {
    getAnalytics();
  }, []);

  const getAnalytics = async () => {
    try {
      setLoading(true);
      let token=localStorage.getItem('token')
      let response = await axios.get(`${BASE_URL}/admin/getAnalyticsReviews`,{
        headers:{
          Authorization:`Bearer ${token}`
        }
      });
      console.log(response.data);
      setAnalytics(response.data.analytics);
    } catch (e) {
      console.log(e.message);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading analytics...</div>
      </div>
    );
  }

  // Process data from API
  const monthlyData = analytics.monthlyComparison.map(item => ({
    month: item.month.split(' ')[0].substring(0, 3),
    reviews: item.count
  }));

  const performanceData = analytics.performanceTrends.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    reviews: item.count
  }));

  const ratingData = analytics.ratingDistribution.map(item => ({
    rating: `${item.rating} Star`,
    count: item.count
  })).reverse();

  const trafficSourcesData = analytics.trafficSources.map(item => ({
    name: item.name,
    value: item.count,
    percentage: parseFloat(item.percentage)
  }));

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#6B7280'];

  const stats = [
    {
      label: 'Total Reviews',
      value: analytics.totalReviews.toString(),
      change: `${analytics.growthRate > 0 ? '+' : ''}${analytics.growthRate}% this month`,
      changePositive: analytics.growthRate >= 0,
      color: 'text-blue-600'
    },
    {
      label: 'Avg. Rating',
      value: `${analytics.avgRating.toFixed(1)}/5`,
      subtitle: 'Platform average',
      color: 'text-orange-600'
    },
    {
      label: 'This Month',
      value: analytics.currentMonthReviews.toString(),
      subtitle: `${analytics.lastMonthReviews} last month`,
      color: 'text-green-600'
    },
    {
      label: 'Growth Rate',
      value: `${analytics.growthRate}%`,
      subtitle: 'Month over month',
      color: 'text-purple-600'
    },
  ];

  const quickStats = [
    { label: 'Total Reviews', value: analytics.totalReviews.toString(), icon: BarChart3, bgColor: 'bg-blue-50' },
    { 
      label: 'Positive Reviews', 
      value: `${Math.round((analytics.ratingDistribution.find(r => r.rating === 5)?.count || 0) / analytics.totalReviews * 100)}%`, 
      icon: TrendingUp, 
      bgColor: 'bg-green-50' 
    },
    { 
      label: 'Average Rating', 
      value: analytics.avgRating.toFixed(1), 
      icon: Activity, 
      bgColor: 'bg-purple-50' 
    },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <ToastContainer />
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Analytics Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Platform performance metrics and insights.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="text-sm text-gray-500 mb-2">{stat.label}</div>
            <div className={`text-3xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
            {stat.change && (
              <div className={`text-xs ${stat.changePositive ? 'text-green-600' : 'text-red-600'}`}>
                {stat.change}
              </div>
            )}
            {stat.subtitle && (
              <div className="text-xs text-gray-400">{stat.subtitle}</div>
            )}
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Monthly Review Growth */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Review Growth</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Line 
                type="monotone" 
                dataKey="reviews" 
                stroke="#3B82F6" 
                strokeWidth={2}
                dot={{ fill: '#3B82F6', r: 4 }}
                name="Reviews"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Performance */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Line 
                type="monotone" 
                dataKey="reviews" 
                stroke="#10B981" 
                strokeWidth={2}
                dot={{ fill: '#10B981', r: 4 }}
                name="Reviews"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Rating Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ratingData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="rating" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
              <Bar dataKey="count" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Sources */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Traffic Sources</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={trafficSourcesData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name}: ${percentage.toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {trafficSourcesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-4 justify-center mt-4">
            {trafficSourcesData.map((source, index) => (
              <div key={index} className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <span className="text-sm text-gray-600">{source.name}: {source.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats Section */}
      <div className="bg-white rounded-lg shadow p-6 mt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Stats</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickStats.map((stat, index) => (
            <div key={index} className={`${stat.bgColor} rounded-lg p-6 flex items-center justify-between`}>
              <div>
                <div className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
              <stat.icon className="text-gray-400" size={40} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}