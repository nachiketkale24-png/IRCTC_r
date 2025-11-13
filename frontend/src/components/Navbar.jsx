import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar(){
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  function logout(){
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  const currentDate = new Date().toLocaleDateString('en-GB', { 
    day: '2-digit', 
    month: 'short', 
    year: 'numeric' 
  });
  const currentTime = new Date().toLocaleTimeString('en-GB', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });

  return (
    <>
      {/* Top Header Bar - IRCTC Style */}
      <div className="bg-blue-900 text-white text-xs py-1">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                <span className="text-blue-900 font-bold text-sm">IR</span>
              </div>
              <span className="font-semibold">IRCTC</span>
            </Link>
          </div>
          
          <div className="flex items-center gap-4">
            <span>{currentDate} [{currentTime}]</span>
            <span>हिंदी</span>
            <span>A A A</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="bg-white shadow-md border-b-2 border-blue-600">
        <div className="container mx-auto px-4">
          {/* Primary Navigation */}
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-6">
              <Link to="/" className="text-blue-600 hover:text-blue-800 font-semibold">HOME</Link>
              <Link to="/" className="text-orange-600 hover:text-orange-800 font-semibold">TRAINS</Link>
              <Link to="/" className="text-gray-700 hover:text-blue-600">BUSES</Link>
              <Link to="/" className="text-gray-700 hover:text-blue-600">FLIGHTS</Link>
              <Link to="/" className="text-gray-700 hover:text-blue-600">HOTELS</Link>
              <Link to="/" className="text-gray-700 hover:text-blue-600">HOLIDAYS</Link>
            </div>

            <div className="flex items-center gap-4">
              {token ? (
                <>
                  <Link to="/my-tickets" className="text-gray-700 hover:text-blue-600 text-sm">MY TICKETS</Link>
                  {user?.role === "admin" && (
                    <Link to="/admin" className="text-gray-700 hover:text-blue-600 text-sm">ADMIN</Link>
                  )}
                  <button 
                    onClick={logout} 
                    className="bg-red-600 text-white px-4 py-1 rounded text-sm hover:bg-red-700"
                  >
                    LOGOUT
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-blue-600 text-sm font-semibold">LOGIN</Link>
                  <Link to="/register" className="bg-green-600 text-white px-4 py-1 rounded text-sm hover:bg-green-700 font-semibold">
                    REGISTER
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
