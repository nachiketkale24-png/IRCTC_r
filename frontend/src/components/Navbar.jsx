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

  return (
    <nav className="bg-white shadow">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-400 flex items-center justify-center text-white font-bold">iR</div>
          <div>
            <div className="font-semibold text-lg">iRail</div>
            <div className="text-xs text-gray-500">Next-gen train booking</div>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm text-gray-700 hover:text-black">Trains</Link>
          {token ? (
            <>
              <Link to="/my-tickets" className="text-sm text-gray-700 hover:text-black">My Tickets</Link>
              {user?.role === "admin" && <Link to="/admin" className="text-sm text-gray-700 hover:text-black">Admin</Link>}
              <button onClick={logout} className="ml-2 bg-red-500 text-white px-3 py-1 rounded">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-700 hover:text-black">Login</Link>
              <Link to="/register" className="ml-2 bg-teal-500 text-white px-3 py-1 rounded text-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
