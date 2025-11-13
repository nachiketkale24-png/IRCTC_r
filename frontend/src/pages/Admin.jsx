import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function Admin(){
  const [data, setData] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("overview");

  useEffect(()=>{
    // Fetch overview data
    api.get("/api/admin/overview")
      .then(r => {
        const responseData = r.data.data || r.data;
        setData(responseData);
      })
      .catch((err) => {
        console.error("Error fetching admin data:", err);
        setData(null);
      });

    // Fetch all tickets
    api.get("/api/tickets")
      .then(r => {
        const ticketsData = r.data.data || r.data.tickets || r.data || [];
        setTickets(ticketsData);
      })
      .catch((err) => {
        console.error("Error fetching tickets:", err);
        setTickets([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center min-h-screen">
    <div className="text-xl">Loading admin dashboard...</div>
  </div>;

  const overview = data?.overview || {};
  const revenue = data?.revenue || {};

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard</h2>
        
        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6 border-b border-gray-200">
          <button
            onClick={() => setSelectedTab("overview")}
            className={`px-6 py-3 font-semibold ${
              selectedTab === "overview"
                ? "text-orange-600 border-b-2 border-orange-600"
                : "text-gray-600 hover:text-orange-600"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setSelectedTab("tickets")}
            className={`px-6 py-3 font-semibold ${
              selectedTab === "tickets"
                ? "text-orange-600 border-b-2 border-orange-600"
                : "text-gray-600 hover:text-orange-600"
            }`}
          >
            All Tickets ({tickets.length})
          </button>
        </div>

        {/* Overview Tab */}
        {selectedTab === "overview" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-sm text-gray-500 mb-2">Total Trains</div>
                <div className="text-3xl font-bold text-gray-800">{overview.totalTrains || 0}</div>
                <div className="text-xs text-gray-400 mt-2">Active: {overview.activeTrains || 0}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-sm text-gray-500 mb-2">Total Tickets</div>
                <div className="text-3xl font-bold text-gray-800">{overview.totalTickets || 0}</div>
                <div className="text-xs text-gray-400 mt-2">Confirmed: {overview.confirmedTickets || 0}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-sm text-gray-500 mb-2">Total Revenue</div>
                <div className="text-3xl font-bold text-orange-600">₹{revenue.total || 0}</div>
                <div className="text-xs text-gray-400 mt-2">Today: ₹{revenue.today || 0}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-sm text-gray-500 mb-2">Total Users</div>
                <div className="text-3xl font-bold text-gray-800">{overview.totalUsers || 0}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="text-sm text-gray-500 mb-2">Net Revenue</div>
                <div className="text-3xl font-bold text-green-600">₹{revenue.net || 0}</div>
                <div className="text-xs text-gray-400 mt-2">Refunded: ₹{revenue.refunded || 0}</div>
              </div>
            </div>
          </>
        )}

        {/* Tickets Tab */}
        {selectedTab === "tickets" && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {tickets.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎫</div>
                <p className="text-xl text-gray-600">No tickets booked yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-orange-600 text-white">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">PNR</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Train</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Route</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Passengers</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Class</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase">Status</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold uppercase">Fare</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {tickets.map((ticket, idx) => (
                      <tr key={ticket._id || idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <span className="font-mono font-bold text-blue-600">{ticket.pnr}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-gray-800">
                            {ticket.train_id?.train_name || ticket.train_name || "N/A"}
                          </div>
                          <div className="text-xs text-gray-500">
                            #{ticket.train_id?.train_number || ticket.train_number || "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            <div className="font-medium">{ticket.from_station || "N/A"}</div>
                            <div className="text-gray-500">→ {ticket.to_station || "N/A"}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                            {ticket.passengers?.length || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-medium">{ticket.class_type || "N/A"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            {ticket.journey_date ? new Date(ticket.journey_date).toLocaleDateString('en-IN') : "N/A"}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            ticket.booking_status === "confirmed" || ticket.status === "confirmed"
                              ? "bg-green-100 text-green-800"
                              : ticket.booking_status === "cancelled" || ticket.status === "cancelled"
                              ? "bg-red-100 text-red-800"
                              : ticket.booking_status === "waitlist" || ticket.status === "waitlist"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}>
                            {ticket.booking_status || ticket.status || "N/A"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-bold text-gray-800">₹{ticket.total_fare || 0}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

