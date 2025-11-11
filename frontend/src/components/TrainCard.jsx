import React from "react";
import { useNavigate } from "react-router-dom";

export default function TrainCard({ train }){
  const navigate = useNavigate();
  const classes = train.classes || {};
  return (
    <div className="bg-white rounded-2xl shadow p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold">{train.train_name}</h3>
            <div className="text-sm text-gray-500">{train.operator}</div>
          </div>
          <div className="text-xs px-3 py-1 bg-gray-100 rounded">{train._id.slice(-6)}</div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {["1AC","2AC","3AC","Sleeper"].map(c => (
            <div key={c} className="p-3 border rounded-lg">
              <div className="text-xs text-gray-500">{c}</div>
              <div className="font-medium">{classes[c]?.available_seats ?? "-"} seats</div>
              <div className="text-sm text-gray-700">₹{classes[c]?.fare ?? "-"}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <button onClick={() => navigate(`/book/${train._id}`)} className="flex-1 bg-teal-500 text-white py-2 rounded-lg">Book</button>
        <button onClick={() => { navigator.clipboard?.writeText(train._id); }} className="px-3 py-2 border rounded-lg">ID</button>
      </div>
    </div>
  );
}
