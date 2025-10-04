import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  Menu, 
  X,
  DollarSign
} from 'lucide-react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Users, label: 'Users', path: '/admin/users' },
    { icon: Building2, label: 'Businesses', path: '/admin/businesses' },
    
    { icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
    { icon: DollarSign, label: 'Plans', path: '/admin/plans' },
 
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  const getCurrentPageTitle = () => {
    const menuItem = menuItems.find(m => m.path === currentPath);
    return menuItem ? menuItem.label : 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-gray-50">
  
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#1e293b] text-white transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
       
          <div className="flex items-center justify-between p-6 border-b border-gray-700">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-sm">A</div>
                <div>
                  <h1 className="text-lg font-bold">Admin Panel</h1>
                  <p className="text-xs text-gray-400">DineReviews Management</p>
                </div>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X size={24} />
            </button>
          </div>

   
          <nav className="flex-1 p-4 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                  currentPath === item.path
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                <item.icon size={20} />
                <span className="text-sm">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

   
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

    
      <div className="flex-1 flex flex-col overflow-hidden">
      
        <header className="bg-[#2d3748] text-white shadow-lg">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden hover:bg-gray-700 p-2 rounded"
              >
                <Menu size={24} />
              </button>
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <LayoutDashboard size={16} />
                  <span>{getCurrentPageTitle()}</span>
                </div>
                <h2 className="text-xl font-bold">Admin</h2>
              </div>
            </div>
            <div className="bg-white text-gray-800 px-4 py-2 rounded-full text-sm font-medium">
              Administrator
            </div>
          </div>
        </header>


        <main className="flex-1 overflow-y-auto p-4 md:p-6">
        
          <Outlet />
        </main>
      </div>
    </div>
  );
}