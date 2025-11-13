import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function Admin(){
  const [data, setData] = useState(null);

  useEffect(()=>{
    api.get("/api/admin/overview")
      .then(r => {
        // Handle new response format: { success: true, data: { overview: {...}, revenue: {...} } }
        const responseData = r.data.data || r.data;
        setData(responseData);
      })
      .catch((err) => {
        console.error("Error fetching admin data:", err);
        setData(null);
      });
  }, []);

  if (!data) return <div>Loading admin dashboard…</div>;

  const overview = data.overview || {};
  const revenue = data.revenue || {};

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Admin Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Trains</div>
          <div className="text-2xl font-bold">{overview.totalTrains || 0}</div>
          <div className="text-xs text-gray-400 mt-1">Active: {overview.activeTrains || 0}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Tickets</div>
          <div className="text-2xl font-bold">{overview.totalTickets || 0}</div>
          <div className="text-xs text-gray-400 mt-1">Confirmed: {overview.confirmedTickets || 0}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Revenue</div>
          <div className="text-2xl font-bold">₹{revenue.total || 0}</div>
          <div className="text-xs text-gray-400 mt-1">Today: ₹{revenue.today || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Total Users</div>
          <div className="text-2xl font-bold">{overview.totalUsers || 0}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Net Revenue</div>
          <div className="text-2xl font-bold">₹{revenue.net || 0}</div>
          <div className="text-xs text-gray-400 mt-1">Refunded: ₹{revenue.refunded || 0}</div>
        </div>
      </div>
    </div>
  );
}

