import React, { useEffect, useState } from 'react';
import { Search, Plus, Users, Trash2, X } from 'lucide-react';
import axios from 'axios';
import { BASE_URL } from '../baseurl';

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [subscriptionFilter, setSubscriptionFilter] = useState('all');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.business?.businessEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.business?.businessName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSubscription = subscriptionFilter === 'all' || 
      (subscriptionFilter === 'subscribed' && user.subscription) ||
      (subscriptionFilter === 'unsubscribed' && !user.subscription);
    
    return matchesSearch && matchesSubscription;
  });

  useEffect(() => {
    getUsers();
  }, []);

  const getUsers = async () => {
    try {
      setLoading(true);
      let token = localStorage.getItem('token');
      let response = await axios.get(`${BASE_URL}/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      console.log(response.data);
      setUsers(response.data.users);
    } catch (e) {
      console.error('Error fetching users:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    alert(userId)
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        let token = localStorage.getItem('token');
        await axios.delete(`${BASE_URL}/deleteUser/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setUsers(users.filter(user => user._id !== userId));
      } catch (e) {
        console.error('Error deleting user:', e);
        alert('Failed to delete user');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Users Management</h1>
          <p className="text-gray-600 mt-1">Manage platform users and their businesses.</p>
        </div>
        <button 
          onClick={getUsers}
          className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-colors w-full sm:w-auto justify-center"
        >
          <Plus size={20} />
          Refresh
        </button>
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by username, business name, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            />
          </div>

          <select
            value={subscriptionFilter}
            onChange={(e) => setSubscriptionFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent bg-white"
          >
            <option value="all">All Users</option>
            <option value="subscribed">Subscribed</option>
            <option value="unsubscribed">Unsubscribed</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Username</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Business Name</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Business Email</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Phone</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Reviews</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Visits</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Subscription</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Created</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Last Active</th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="10" className="text-center py-16">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-lg font-medium text-gray-500">Loading users...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-16">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Users size={40} className="opacity-50" />
                      </div>
                      <p className="text-lg font-medium text-gray-500">No data</p>
                      <p className="text-sm text-gray-400 mt-1">No users found matching your filters</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {user.userName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {user.business?.businessName || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user.business?.businessEmail || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {user.business?.phoneNumber || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {user.reviewsUser || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                        {user.business?.visitCount || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        user.subscription 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {user.subscription ? 'Active' : 'None'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDateTime(user.lastGivenOn)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => handleDelete(user._id)}
                        className="text-red-600 hover:text-red-800 transition-colors"
                        title="Delete user"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 text-sm text-gray-600">
        Showing {filteredUsers.length} of {users.length} users
      </div>
    </div>
  );
}