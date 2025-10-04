import { Outlet, Navigate } from "react-router-dom";

const Middleware = () => {
  return localStorage.getItem('token') 
    ? <Outlet /> 
    : <Navigate to="/" />;
};

export default Middleware;
