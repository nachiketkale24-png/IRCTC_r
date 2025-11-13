import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";

export default function TrainDetails() {
  const { trainId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [train, setTrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedQuota, setSelectedQuota] = useState("GENERAL");

  useEffect(() => {
    // Set default date to today
    const today = new Date();
    setSelectedDate(today.toISOString().split('T')[0]);

    // Fetch train details
    api.get(`/api/trains/${trainId}`)
      .then(r => {
        const trainData = r.data.data || r.data;
        setTrain(trainData);
        
        // Set default class to first available class
        if (trainData.classes) {
          const firstClass = Object.keys(trainData.classes).find(c => trainData.classes[c].total_seats > 0);
          setSelectedClass(firstClass || "2AC");
        }
      })
      .catch(err => {
        console.error("Error fetching train:", err);
        alert("Failed to load train details");
      })
      .finally(() => setLoading(false));
  }, [trainId]);

  const handleContinue = () => {
    if (!selectedClass || !selectedDate) {
      alert("Please select class and date");
      return;
    }

    // Navigate to booking page with selected details
    navigate(`/book/${trainId}`, {
      state: {
        train,
        selectedClass,
        selectedDate,
        selectedQuota
      }
    });
  };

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
          <button onClick={() => navigate("/")} className="bg-orange-600 text-white px-6 py-2 rounded hover:bg-orange-700">
            Go Back to Home
          </button>
        </div>
      </div>
    );
  }

  const availableClasses = Object.entries(train.classes || {}).filter(([_, classInfo]) => classInfo.total_seats > 0);
  const selectedClassInfo = train.classes?.[selectedClass];

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-gray-600 hover:text-gray-800 flex items-center gap-2"
        >
          ← Back to Search Results
        </button>

        {/* Train Header Card */}
        <div className="bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">{train.train_name}</h1>
              <p className="text-orange-100 text-lg mt-1">Train #{train.train_number}</p>
            </div>
            <div className="bg-white bg-opacity-20 px-4 py-2 rounded">
              <span className="font-semibold">{train.train_type}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
            <div>
              <p className="text-orange-100 text-sm">Departure</p>
              <p className="text-2xl font-bold">{train.source_station.name}</p>
              <p className="text-orange-100">{train.source_station.code}</p>
            </div>
            <div className="text-center">
              <p className="text-orange-100 text-sm">Journey Duration</p>
              <p className="text-2xl font-bold">{train.duration}</p>
              <p className="text-orange-100">{train.total_distance} km</p>
            </div>
            <div className="text-right">
              <p className="text-orange-100 text-sm">Arrival</p>
              <p className="text-2xl font-bold">{train.destination_station.name}</p>
              <p className="text-orange-100">{train.destination_station.code}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Section - Selection Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Select Your Travel Preferences</h2>

              {/* Journey Date */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Journey Date *</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-orange-600 focus:outline-none text-lg"
                />
              </div>

              {/* Class Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Select Class *</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availableClasses.map(([className, classInfo]) => (
                    <div
                      key={className}
                      onClick={() => setSelectedClass(className)}
                      className={`cursor-pointer border-2 rounded-lg p-4 transition ${
                        selectedClass === className
                          ? 'border-orange-600 bg-orange-50'
                          : 'border-gray-200 hover:border-orange-300'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg">{className}</h3>
                          <p className="text-sm text-gray-600">
                            {classInfo.available_seats > 0 
                              ? `${classInfo.available_seats} seats available` 
                              : 'Waitlist Available'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-orange-600">₹{classInfo.fare}</p>
                          <p className="text-xs text-gray-500">per person</p>
                        </div>
                      </div>
                      {selectedClass === className && (
                        <div className="mt-2 text-orange-600 text-sm font-semibold">
                          ✓ Selected
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quota Selection */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quota</label>
                <select
                  value={selectedQuota}
                  onChange={e => setSelectedQuota(e.target.value)}
                  className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-orange-600 focus:outline-none"
                >
                  <option value="GENERAL">General Quota</option>
                  <option value="TATKAL">Tatkal</option>
                  <option value="LADIES">Ladies Quota</option>
                  <option value="SENIOR_CITIZEN">Senior Citizen</option>
                  <option value="LOWER_BERTH">Lower Berth/Senior Citizen</option>
                </select>
              </div>

              {/* Running Days Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-2">Running Days</h3>
                <div className="flex gap-2 flex-wrap">
                  {train.running_days && Object.entries(train.running_days).map(([day, runs]) => (
                    <span
                      key={day}
                      className={`px-3 py-1 rounded text-sm font-medium ${
                        runs ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {day.substring(0, 3).toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Section - Summary & Continue */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Booking Summary</h3>

              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Train</span>
                  <span className="font-semibold">{train.train_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date</span>
                  <span className="font-semibold">
                    {selectedDate ? new Date(selectedDate).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    }) : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Class</span>
                  <span className="font-semibold">{selectedClass || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quota</span>
                  <span className="font-semibold">{selectedQuota}</span>
                </div>
              </div>

              {selectedClassInfo && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Base Fare</span>
                    <span className="text-2xl font-bold text-orange-600">₹{selectedClassInfo.fare}</span>
                  </div>
                  <p className="text-xs text-gray-500">*Final fare will be calculated with GST and other charges</p>
                </div>
              )}

              <button
                onClick={handleContinue}
                disabled={!selectedClass || !selectedDate}
                className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold text-lg hover:bg-orange-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Continue to Passenger Details
              </button>

              <button
                onClick={() => navigate("/")}
                className="w-full mt-3 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Cancel
              </button>

              <div className="mt-6 text-xs text-gray-500">
                <p className="mb-2">⚠️ Important:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Cancellation charges apply</li>
                  <li>Valid ID proof required</li>
                  <li>Chart preparation 4 hrs before</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
