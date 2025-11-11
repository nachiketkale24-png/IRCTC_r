import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function Admin(){
  const [data, setData] = useState(null);

  useEffect(()=>{
    api.get("/api/admin/overview")
      .then(r => setData(r.data))
      .catch(()=> setData(null));
  }, []);

  if (!data) return <div>Loading admin dashboard…</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Admin Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Trains</div>
          <div className="text-2xl font-bold">{data.totalTrains}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Tickets</div>
          <div className="text-2xl font-bold">{data.totalTickets}</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Revenue</div>
          <div className="text-2xl font-bold">₹{data.totalRevenue}</div>
        </div>
      </div>
    </div>
  );
}
