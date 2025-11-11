import React, { useEffect, useState } from "react";
import api from "../services/api";
import TrainCard from "../components/TrainCard";

export default function Home(){
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=> {
    api.get("/api/trains")
      .then(r => setTrains(r.data))
      .catch(()=>{})
      .finally(()=> setLoading(false));
  }, []);

  return (
    <>
      <header className="mb-8">
        <div className="bg-gradient-to-r from-teal-400 to-cyan-400 rounded-xl p-8 text-white">
          <h1 className="text-3xl font-bold">Book trains faster — iRail</h1>
          <p className="mt-2 opacity-90">Search trains, choose class, pay and get your PNR instantly.</p>
        </div>
      </header>

      {loading ? <div>Loading trains…</div> : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {trains.map(tr => <TrainCard key={tr._id} train={tr} />)}
        </div>
      )}
    </>
  );
}
