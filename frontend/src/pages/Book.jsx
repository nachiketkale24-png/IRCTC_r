import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";

export default function Book(){
  const { trainId } = useParams();
  const location = useLocation();
  const nav = useNavigate();
  
  // Get pre-selected details from TrainDetails page
  const { train: preTrain, selectedClass: preClass, selectedDate: preDate, selectedQuota: preQuota } = location.state || {};
  
  const [train, setTrain] = useState(preTrain || null);
  const [classType, setClassType] = useState(preClass || "2AC");
  const [quota, setQuota] = useState(preQuota || "GENERAL");
  const [date, setDate] = useState(preDate || "");
  const [loading, setLoading] = useState(!preTrain);
  const [passengers, setPassengers] = useState([
    { name: "", age: "", gender: "Male", berthPreference: "No Preference" }
  ]);

  useEffect(()=>{
    // If train data not passed from previous page, fetch it
    if (!preTrain) {
      const today = new Date();
      setDate(today.toISOString().split('T')[0]);

      api.get(`/api/trains/${trainId}`)
        .then(r => {
          const trainData = r.data.data || r.data;
          setTrain(trainData);
        })
        .catch((err) => {
          console.error("Error fetching train:", err);
        })
        .finally(()=> setLoading(false));
    }
  }, [trainId, preTrain]);

  const addPassenger = () => {
    if (passengers.length < 6) {
      setPassengers([...passengers, { name: "", age: "", gender: "Male", berthPreference: "No Preference" }]);
    }
  };

  const removePassenger = (index) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((_, i) => i !== index));
    }
  };

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  async function book(){
    // Validate passengers
    const invalidPassenger = passengers.find(p => !p.name || !p.age);
    if (invalidPassenger) {
      alert("Please fill all passenger details");
      return;
    }

    try {
      const res = await api.post("/api/tickets", {
        train_id: trainId,
        source: { code: train.source_station.code, name: train.source_station.name },
        destination: { code: train.destination_station.code, name: train.destination_station.name },
        journey_date: date,
        class_type: classType,
        quota: quota,
        passengers: passengers.map(p => ({
          name: p.name,
          age: parseInt(p.age),
          gender: p.gender,
          berth_preference: p.berthPreference,
          concession_type: "None"
        })),
        payment_mode: "UPI"
      });
      const ticketData = res.data.data || res.data;
      const pnr = ticketData.ticket?.pnr || ticketData.pnr || "N/A";
      alert("✅ Booking Confirmed! PNR: " + pnr);
      nav("/my-tickets");
    } catch (e) {
      alert(e.response?.data?.message || "Booking failed");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading train details...</p>
        </div>
      </div>
    );
  }

  if (!train) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Train Not Found</h2>
          <button onClick={() => nav("/")} className="bg-orange-600 text-white px-6 py-2 rounded hover:bg-orange-700">
            Go Back to Home
          </button>
        </div>
      </div>
    );
  }

  const selectedClass = train.classes?.[classType];
  const fare = selectedClass?.fare || 0;
  const totalFare = fare * passengers.length;

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto px-4">
        {/* Train Info Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{train.train_name}</h1>
              <p className="text-gray-600 text-lg">Train #{train.train_number}</p>
              <p className="text-sm text-gray-500 mt-1">{train.operator}</p>
            </div>
            <div className="bg-blue-100 px-4 py-2 rounded">
              <span className="text-blue-800 font-semibold">{train.train_type}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t">
            <div>
              <p className="text-sm text-gray-500">From</p>
              <p className="font-semibold text-lg">{train.source_station.name}</p>
              <p className="text-sm text-gray-600">{train.source_station.code}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-500">Duration</p>
              <p className="font-semibold text-lg">{train.duration}</p>
              <p className="text-sm text-gray-600">{train.total_distance} km</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">To</p>
              <p className="font-semibold text-lg">{train.destination_station.name}</p>
              <p className="text-sm text-gray-600">{train.destination_station.code}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Side - Booking Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Booking Details</h2>

              {/* Journey Date & Class Selection */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Journey Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full p-3 border-2 border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Class</label>
                  <select
                    value={classType}
                    onChange={e => setClassType(e.target.value)}
                    className="w-full p-3 border-2 border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                  >
                    {Object.keys(train.classes || {}).filter(c => train.classes[c].total_seats > 0).map(c => (
                      <option key={c} value={c}>
                        {c} - ₹{train.classes[c].fare}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Quota</label>
                  <select
                    value={quota}
                    onChange={e => setQuota(e.target.value)}
                    className="w-full p-3 border-2 border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                  >
                    <option>GENERAL</option>
                    <option>TATKAL</option>
                    <option>LADIES</option>
                    <option>SENIOR CITIZEN</option>
                  </select>
                </div>
              </div>

              {/* Availability Info */}
              {selectedClass && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-sm text-gray-600">Available Seats</p>
                      <p className="text-2xl font-bold text-green-600">{selectedClass.available_seats}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Fare (per person)</p>
                      <p className="text-2xl font-bold text-gray-800">₹{fare}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Seats</p>
                      <p className="text-2xl font-bold text-gray-600">{selectedClass.total_seats}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Passenger Details */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-800">Passenger Details</h3>
                  <button
                    onClick={addPassenger}
                    disabled={passengers.length >= 6}
                    className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    + Add Passenger
                  </button>
                </div>

                {passengers.map((passenger, idx) => (
                  <div key={idx} className="bg-gray-50 p-4 rounded-lg mb-4 border-2 border-gray-200">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-gray-700">Passenger {idx + 1}</h4>
                      {passengers.length > 1 && (
                        <button
                          onClick={() => removePassenger(idx)}
                          className="text-red-600 text-sm hover:text-red-800"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                          type="text"
                          value={passenger.name}
                          onChange={e => updatePassenger(idx, 'name', e.target.value)}
                          placeholder="Enter full name"
                          className="w-full p-2 border border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                        <input
                          type="number"
                          value={passenger.age}
                          onChange={e => updatePassenger(idx, 'age', e.target.value)}
                          placeholder="Age"
                          min="1"
                          max="120"
                          className="w-full p-2 border border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                        <select
                          value={passenger.gender}
                          onChange={e => updatePassenger(idx, 'gender', e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Berth Preference</label>
                        <select
                          value={passenger.berthPreference}
                          onChange={e => updatePassenger(idx, 'berthPreference', e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded focus:border-orange-600 focus:outline-none"
                        >
                          <option>No Preference</option>
                          <option>Lower</option>
                          <option>Middle</option>
                          <option>Upper</option>
                          <option>Side Lower</option>
                          <option>Side Upper</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Side - Fare Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Fare Summary</h3>
              
              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Base Fare ({classType})</span>
                  <span className="font-semibold">₹{fare}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Passengers</span>
                  <span className="font-semibold">× {passengers.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quota</span>
                  <span className="font-semibold">{quota}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-6 pb-6 border-b">
                <span className="text-xl font-bold text-gray-800">Total Fare</span>
                <span className="text-3xl font-bold text-orange-600">₹{totalFare}</span>
              </div>

              <button
                onClick={book}
                className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-orange-700 transition mb-3"
              >
                Proceed to Pay
              </button>

              <button
                onClick={() => nav("/")}
                className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Cancel Booking
              </button>

              <div className="mt-6 text-xs text-gray-500">
                <p className="mb-2">⚠️ Important Notes:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Cancellation charges apply</li>
                  <li>Valid ID required during journey</li>
                  <li>Chart preparation 4 hours before</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
