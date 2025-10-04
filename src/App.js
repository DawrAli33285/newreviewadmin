import React, { useEffect, useState } from 'react';
import { Users, Store, Award, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { BASE_URL } from './baseurl';
import axios from 'axios';

export default function App() {
  const [dashboardData, setDashboardData] = useState({
    users: [],
    business: [],
    reviews: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardData();
  }, []);

  const getDashboardData = async () => {
    try {
      setLoading(true);
      let token = localStorage.getItem('token');
      let response = await axios.get(`${BASE_URL}/getAdminDashboard`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log(response.data);
      setDashboardData(response.data);
      setLoading(false);
    } catch (e) {
      toast.error('Failed to load dashboard data');
      setLoading(false);
    }
  };

  // Calculate statistics from real data
  const totalUsers = dashboardData.users?.length || 0;
  const totalBusinesses = dashboardData.business?.length || 0;
  const totalReviews = dashboardData.reviews?.length || 0;
  const activeBusinesses = dashboardData.business?.filter(b => b.visitCount > 0).length || 0;
  const platformHealth = totalBusinesses > 0 ? Math.round((activeBusinesses / totalBusinesses) * 100) : 0;

  const stats = [
    {
      label: 'Total Users',
      value: totalUsers.toString(),
      change: `${totalUsers} total`,
      icon: Users,
      iconColor: 'text-green-600',
      iconBg: 'bg-green-100'
    },
    {
      label: 'Active Businesses',
      value: totalBusinesses.toString(),
      change: `${totalBusinesses} total`,
      icon: Store,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-100'
    },
    {
      label: 'Total Reviews',
      value: totalReviews.toString(),
      change: `${totalReviews} total`,
      icon: Award,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100'
    },
    {
      label: 'Platform Health',
      value: `${platformHealth}%`,
      change: 'Active businesses ratio',
      icon: Activity,
      iconColor: 'text-red-600',
      iconBg: 'bg-red-100'
    },
  ];

  // Format date function
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  // Get recent users (last 5)
  const recentUsers = dashboardData.users?.slice(-5).reverse() || [];

  // Get recent businesses (last 5)
  const recentBusinesses = dashboardData.business?.slice(-5).reverse() || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ToastContainer />
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to the admin dashboard. Monitor and manage your platform.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className={`text-3xl font-bold mt-2 ${stat.iconColor}`}>
                  {stat.value}
                </p>
                <p className="text-gray-500 text-xs mt-2">{stat.change}</p>
              </div>
              <div className={`${stat.iconBg} p-3 rounded-lg`}>
                <stat.icon className={stat.iconColor} size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-lg shadow">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Recent Users</h2>
            <Link to="/admin/users" className="text-blue-600 text-sm hover:underline font-medium">
              View all
            </Link>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-600 border-b border-gray-200">
                    <th className="pb-3 font-semibold">Username</th>
                    <th className="pb-3 font-semibold hidden sm:table-cell">Reviews</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold hidden md:table-cell">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recentUsers.length > 0 ? (
                    recentUsers.map((user, idx) => (
                      <tr key={user._id || idx} className="border-b border-gray-100 last:border-0">
                        <td className="py-3 text-gray-900 font-medium text-sm">
                          {user.userName?.startsWith('deleteduser-') 
                            ? 'Deleted User' 
                            : user.userName || 'N/A'}
                        </td>
                        <td className="py-3 text-gray-600 hidden sm:table-cell text-sm">
                          {user.reviewsUser || 0}
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            user.userName?.startsWith('deleteduser-')
                              ? 'text-red-600 bg-red-50'
                              : 'text-green-600 bg-green-50'
                          }`}>
                            {user.userName?.startsWith('deleteduser-') ? 'Deleted' : 'Active'}
                          </span>
                        </td>
                        <td className="py-3 text-gray-600 hidden md:table-cell text-sm">
                          {formatDate(user.createdAt)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="pt-12 pb-8 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-400">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <Users size={32} className="opacity-50" />
                          </div>
                          <p className="text-sm font-medium">No users found</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Businesses */}
        <div className="bg-white rounded-lg shadow">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">Recent Businesses</h2>
            <Link to="/admin/businesses" className="text-blue-600 text-sm hover:underline font-medium">
              View all
            </Link>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600 border-b border-gray-200">
                    <th className="pb-3 font-semibold">Business Name</th>
                    <th className="pb-3 font-semibold hidden lg:table-cell">Email</th>
                    <th className="pb-3 font-semibold">Visits</th>
                    <th className="pb-3 font-semibold hidden sm:table-cell">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBusinesses.length > 0 ? (
                    recentBusinesses.map((business, idx) => (
                      <tr key={business._id || idx} className="border-b border-gray-100 last:border-0">
                        <td className="py-3 text-gray-900 font-medium">
                          {business.businessName || 'N/A'}
                        </td>
                        <td className="py-3 text-gray-600 hidden lg:table-cell truncate max-w-[150px]">
                          {business.businessEmail || 'N/A'}
                        </td>
                        <td className="py-3">
                          <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded text-xs font-medium">
                            {business.visitCount || 0}
                          </span>
                        </td>
                        <td className="py-3 text-gray-600 hidden sm:table-cell">
                          {formatDate(business.createdAt)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="pt-12 pb-8 text-center">
                        <div className="flex flex-col items-center justify-center text-gray-400">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                            <Store size={32} className="opacity-50" />
                          </div>
                          <p className="text-sm font-medium">No businesses found</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}