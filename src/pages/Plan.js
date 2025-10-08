import { useState, useEffect } from 'react';
import { Search, RefreshCw, X, Plus, Edit2, Trash2, Package } from 'lucide-react';
import { ToastContainer,toast } from 'react-toastify';
import { BASE_URL } from '../baseurl';
import axios from 'axios';
export default function PlanManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    planName: '',
    reviewsAllowed: '',
    price: '',
    unlimited: false
  });

  const stats = [
    { label: 'Total Plans', value: plans.length },
    { label: 'Unlimited Plans', value: plans.filter(p => p.unlimited).length },
    { label: 'Limited Plans', value: plans.filter(p => !p.unlimited).length },
    { label: 'Avg Price', value: plans.length > 0 ? `$${Math.round(plans.reduce((acc, p) => acc + p.price, 0) / plans.length)}` : '$0' },
  ];

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    setLoading(true);
    try{

        let response=await axios.get(`${BASE_URL}/getPlans`)
        console.log(response.data)
        setPlans(response.data.plans)
        setLoading(false);
    }catch(e){

    }
  };

  const handleRefresh = () => {
    fetchPlans();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setTypeFilter('');
  };

  const handleOpenModal = (plan = null) => {
    if (plan) {
      setEditMode(true);
      setCurrentPlan(plan);
      setFormData({
        planName: plan.planName,
        reviewsAllowed: plan.reviewsAllowed || '',
        price: plan.price,
        unlimited: plan.unlimited
      });
    } else {
      setEditMode(false);
      setCurrentPlan(null);
      setFormData({
        planName: '',
        reviewsAllowed: '',
        price: '',
        unlimited: false
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditMode(false);
    setCurrentPlan(null);
    setFormData({
      planName: '',
      reviewsAllowed: '',
      price: '',
      unlimited: false
    });
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async(e) => {
    e.preventDefault();
   try{
 
    if (!formData.planName || !formData.price) {
        alert('Please fill in all required fields');
        return;
      }
  
      if (!formData.unlimited && !formData.reviewsAllowed) {
        alert('Please specify reviews allowed for limited plans');
        return;
      }
      
      const planData = {
        planName: formData.planName,
        price: parseFloat(formData.price),
        unlimited: formData.unlimited,
        reviewsAllowed: formData.unlimited ? null : parseInt(formData.reviewsAllowed),
        planId:currentPlan?._id,
    };

      if (editMode) {
        await axios.patch(`${BASE_URL}/editPlan`,planData)
        setPlans(prev => prev.map(p => 
          p._id === currentPlan._id 
            ? { ...p, ...planData, updatedAt: new Date().toISOString() }
            : p
        ));
  
        toast.success("Plan edited sucessfully",{containerId:"plansPage"})
    
      } else {
        const newPlan = {
          ...planData,
          createdAt: new Date().toISOString()
        };
        let response=await axios.post(`${BASE_URL}/createPlan`,newPlan)
        fetchPlans();
        toast.success("Plan created sucessfully",{containerId:"plansPage"})
    
    }
  
      handleCloseModal();

   }catch(e){
    console.log(e.message)
if(e?.response?.data?.error){
    toast.error(e?.response?.data?.error,{containerId:"plansPage"})
}else{
    toast.error("Error occured",{containerId:"plansPage"})
}
   }
  };

  const handleDelete = async(planId) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
    try{
        let response=await axios.delete(`${BASE_URL}/deletePlan/${planId}`)
        setPlans(prev => prev.filter(p => p._id !== planId));
    }catch(e){
        console.log(e.message)
        if(e?.response?.data?.error){
            toast.error(e?.response?.data?.error,{containerId:"plansPage"})
        }else{
            toast.error("Error occured",{containerId:"plansPage"})
        }
    }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const filteredPlans = plans.filter(plan => {
    const matchesSearch = !searchTerm || plan.planName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !typeFilter || 
      (typeFilter === 'unlimited' && plan.unlimited) ||
      (typeFilter === 'limited' && !plan.unlimited);
    
    return matchesSearch && matchesType;
  });

  console.log("FILTERED PLANS")
  console.log(filteredPlans)


  return (
    <>
    <ToastContainer containerId={"plansPage"}/>



    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Plan Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create and manage subscription plans</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={18} />
          Create Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search plans..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[150px]"
          >
            <option value="">All Types</option>
            <option value="unlimited">Unlimited</option>
            <option value="limited">Limited</option>
          </select>

          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={18} />
            Refresh
          </button>

          <button
            onClick={handleClearFilters}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <X size={18} />
            Clear Filters
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Plan Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Reviews Allowed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="flex justify-center items-center">
                      <RefreshCw className="animate-spin text-blue-600" size={24} />
                    </div>
                  </td>
                </tr>
              ) : filteredPlans.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <Package size={48} className="mb-3 opacity-50" />
                      <p className="text-lg font-medium">No plans found</p>
                      <p className="text-sm mt-1">Create your first plan to get started</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPlans.map((plan) => (
                  <tr key={plan._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{plan?.planName?plan?.planName:plan?.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {plan.unlimited ? (
                          <span className="font-medium text-green-600">Unlimited</span>
                        ) : (
                          plan?.
                          reviewsAllowed?.toString()
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900">${plan.price}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-medium rounded-full ${
                        plan.unlimited 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {plan.unlimited ? 'Unlimited' : 'Limited'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(plan.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => handleOpenModal(plan)}
                          className="text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                        >
                          <Edit2 size={16} />
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(plan._id)}
                          className="text-red-600 hover:text-red-800 transition-colors flex items-center gap-1"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">
                {editMode ? 'Edit Plan' : 'Create New Plan'}
              </h2>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plan Name *
                </label>
                <input
                  type="text"
                  name="planName"
                  value={formData.planName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Basic, Pro, Enterprise"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price ($) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="29.99"
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  name="unlimited"
                  id="unlimited"
                  checked={formData.unlimited}
                  onChange={handleInputChange}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="unlimited" className="text-sm font-medium text-gray-700 cursor-pointer">
                  Unlimited Reviews
                </label>
              </div>

              {!formData.unlimited && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reviews Allowed *
                  </label>
                  <input
                    type="number"
                    name="reviewsAllowed"
                    value={formData.reviewsAllowed}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="100"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editMode ? 'Update Plan' : 'Create Plan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    
    </>
  );
}