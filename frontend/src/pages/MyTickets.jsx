import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function MyTickets(){
  const [tickets, setTickets] = useState([]);
  useEffect(()=>{
    api.get("/api/tickets/me")
      .then(r => setTickets(r.data))
      .catch(()=>{});
  }, []);

  async function cancel(id){
    if(!confirm("Cancel this ticket?")) return;
    try {
      await api.delete("/api/tickets/" + id);
      setTickets(t => t.filter(x => x._id !== id));
      alert("Cancelled");
    } catch(e) {
      alert("Cancel failed");
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold mb-4">My Tickets</h2>
      {tickets.length === 0 ? <div>No tickets yet</div> : (
        <div className="space-y-4">
          {tickets.map(t => (
            <div key={t._id} className="bg-white p-4 rounded shadow flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-500">{t.train_id?.train_name}</div>
                <div className="font-medium">{t.class_type} — PNR: {t.pnr}</div>
                <div className="text-sm text-gray-600">{new Date(t.tdate).toLocaleDateString()}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={()=>cancel(t._id)} className="bg-red-500 text-white px-3 py-1 rounded">Cancel</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
