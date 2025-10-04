import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import reportWebVitals from './reportWebVitals';



import App from './App';


import UsersPage from './pages/UsersPage';
import BusinessesPage from './pages/BusinessesPage';
import ContactManagement from './pages/MessagesPage';
import AnalyticsDashboard from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import AdminLayout from './component/AdminLayout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/Signup';
import PlanManagement from './pages/Plan';

const router = createBrowserRouter([
  {
    path: '/',
    element: <LoginPage />
  },
  {
    path: '/signup',
    element: <SignupPage />
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <App />
      },
      {
        path: 'users',
        element: < UsersPage/>
      },
      {
        path: 'businesses',
        element: <BusinessesPage />
      },
      {
path:'plans',
element:<PlanManagement/>
      },
      {
        path: 'messages',
        element: <ContactManagement />
      },
      {
        path: 'analytics',
        element: <AnalyticsDashboard />
      },
      {
        path: 'settings',
        element: <SettingsPage />
      }
    ]
  }
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();