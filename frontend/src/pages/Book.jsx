import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Book(){
  const { trainId } = useParams();
  const [train, setTrain] = useState(null);
  const [classType, setClassType] = useState("2AC");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(()=>{
    api.get(`/api/trains`)
      .then(r => {
        const t = r.data.find(x => x._id === trainId);
        setTrain(t);
      })
      .catch(()=>{})
      .finally(()=> setLoading(false));
  }, [trainId]);

  async function book(){
    try {
      const res = await api.post("/api/tickets", {
        train_id: trainId,
        source: "N/A",
        destination: "N/A",
        tdate: date || new Date().toISOString(),
        class_type: classType,
        payment_mode: "UPI"
      });
      alert("Booked! PNR: " + res.data.ticket.pnr);
      nav("/my-tickets");
    } catch (e) {
      alert(e.response?.data?.message || "Booking failed");
    }
  }

  if (loading) return <div>Loading...</div>;
  if (!train) return <div>Train not found</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow">
      <h2 className="text-2xl font-semibold">{train.train_name}</h2>
      <div className="text-sm text-gray-500 mb-4">{train.operator}</div>

      <label className="block text-sm mb-2">Choose class</label>
      <select value={classType} onChange={e=>setClassType(e.target.value)} className="w-full p-2 border rounded mb-4">
        {["1AC","2AC","3AC","Sleeper"].map(c => (
          <option key={c} value={c}>
            {c} — ₹{train.classes?.[c]?.fare ?? "-"} — {train.classes?.[c]?.available_seats ?? 0} seats
          </option>
        ))}
      </select>

  
      <label className="block text-sm mb-2">Travel date</label>
      <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="w-full p-2 border rounded mb-4" />

      <div className="flex gap-3">
        <button onClick={book} className="flex-1 bg-teal-500 text-white py-2 rounded">Confirm and Pay (simulate)</button>
        <button onClick={()=>nav(-1)} className="px-4 py-2 border rounded">Back</button>
      </div>
    </div>
  );
}
