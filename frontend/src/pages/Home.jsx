import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Home(){
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("booking"); // "booking" or "pnr"
  const [fromStation, setFromStation] = useState("");
  const [toStation, setToStation] = useState("");
  const [journeyDate, setJourneyDate] = useState("");
  const [classType, setClassType] = useState("All Classes");
  const [quota, setQuota] = useState("GENERAL");
  const [flexibleDate, setFlexibleDate] = useState(false);
  const [pwdConcession, setPwdConcession] = useState(false);
  const [availableBerth, setAvailableBerth] = useState(false);
  const [railwayPass, setRailwayPass] = useState(false);
  const [stations, setStations] = useState([]);
  const [fromSuggestions, setFromSuggestions] = useState([]);
  const [toSuggestions, setToSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  
  // PNR Status states
  const [pnrNumber, setPnrNumber] = useState("");
  const [pnrLoading, setPnrLoading] = useState(false);
  const [pnrData, setPnrData] = useState(null);
  const [pnrError, setPnrError] = useState("");

  // Set default date to today
  useEffect(() => {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    setJourneyDate(formattedDate);
  }, []);

  // Fetch stations for autocomplete
  useEffect(() => {
    api.get("/api/stations?limit=1000")
      .then(r => {
        const stationsData = r.data.data || r.data;
        setStations(Array.isArray(stationsData) ? stationsData : []);
      })
      .catch(() => setStations([]));
  }, []);

  const handleFromChange = (e) => {
    const value = e.target.value;
    setFromStation(value);
    if (value.length > 0) {
      const filtered = stations.filter(s => 
        s.station_name.toLowerCase().includes(value.toLowerCase()) ||
        s.station_code.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setFromSuggestions(filtered);
    } else {
      setFromSuggestions([]);
    }
  };

  const handleToChange = (e) => {
    const value = e.target.value;
    setToStation(value);
    if (value.length > 0) {
      const filtered = stations.filter(s => 
        s.station_name.toLowerCase().includes(value.toLowerCase()) ||
        s.station_code.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 5);
      setToSuggestions(filtered);
    } else {
      setToSuggestions([]);
    }
  };

  const handleSearch = async () => {
    if (!fromStation || !toStation) {
      alert("Please select both source and destination stations");
      return;
    }

    setLoading(true);
    try {
      // Extract station codes or names from the input
      const fromCode = fromStation.split(' - ')[0].trim();
      const toCode = toStation.split(' - ')[0].trim();
      const fromName = fromStation.split(' - ')[1]?.trim() || fromStation;
      const toName = toStation.split(' - ')[1]?.trim() || toStation;

      const response = await api.get("/api/trains", {
        params: {
          limit: 500,
          date: journeyDate
        }
      });

      const allTrains = response.data.data || [];
      
      // Filter trains based on source and destination
      const filteredTrains = allTrains.filter(train => {
        const sourceCode = train.source_station?.code || '';
        const sourceName = train.source_station?.name || '';
        const destCode = train.destination_station?.code || '';
        const destName = train.destination_station?.name || '';
        
        // Check if train goes from source to destination
        const hasSource = sourceCode.toLowerCase().includes(fromCode.toLowerCase()) || 
                         sourceName.toLowerCase().includes(fromName.toLowerCase()) ||
                         sourceName.toLowerCase().includes(fromCode.toLowerCase());
        
        const hasDest = destCode.toLowerCase().includes(toCode.toLowerCase()) || 
                       destName.toLowerCase().includes(toName.toLowerCase()) ||
                       destName.toLowerCase().includes(toCode.toLowerCase());
        
        return hasSource && hasDest;
      });

      setSearchResults(filteredTrains);
      setShowResults(true);
      
      if (filteredTrains.length === 0) {
        alert(`No trains found from ${fromStation} to ${toStation}`);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Error searching trains");
      setSearchResults([]);
      setShowResults(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTrain = (trainId) => {
    navigate(`/train/${trainId}`);
  };

  const handlePNRCheck = async () => {
    if (!pnrNumber || pnrNumber.length !== 10) {
      setPnrError("Please enter a valid 10-digit PNR number");
      return;
    }

    setPnrLoading(true);
    setPnrError("");
    setPnrData(null);

    try {
      const response = await api.get(`/api/pnr/${pnrNumber}`);
      setPnrData(response.data.data || response.data);
    } catch (error) {
      setPnrError(error.response?.data?.message || "PNR not found or invalid");
      setPnrData(null);
    } finally {
      setPnrLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content Area - IRCTC Style */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Side - Booking Form / PNR Status */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            {/* Tabs */}
            <div className="flex gap-2 mb-4 border-b">
              <button 
                onClick={() => setActiveTab("pnr")}
                className={`px-4 py-2 text-sm font-semibold ${
                  activeTab === "pnr" 
                    ? "text-orange-600 border-b-2 border-orange-600" 
                    : "text-gray-600 hover:text-orange-600"
                }`}
              >
                PNR STATUS
              </button>
              <button 
                onClick={() => setActiveTab("booking")}
                className={`px-4 py-2 text-sm font-semibold ${
                  activeTab === "booking" 
                    ? "text-orange-600 border-b-2 border-orange-600" 
                    : "text-gray-600 hover:text-orange-600"
                }`}
              >
                BOOK TICKET
              </button>
            </div>

            {/* PNR Status Tab */}
            {activeTab === "pnr" && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">PNR STATUS</h2>
                
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Enter 10 Digit PNR Number
                  </label>
                  <input
                    type="text"
                    value={pnrNumber}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setPnrNumber(value);
                      setPnrError("");
                    }}
                    placeholder="Enter PNR Number"
                    maxLength={10}
                    className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none text-lg font-mono"
                  />
                  {pnrError && (
                    <p className="text-red-600 text-sm mt-2">{pnrError}</p>
                  )}
                </div>

                <button
                  onClick={handlePNRCheck}
                  disabled={pnrLoading}
                  className="w-full bg-orange-600 text-white py-3 rounded font-semibold text-lg hover:bg-orange-700 disabled:bg-gray-400"
                >
                  {pnrLoading ? "Checking..." : "Get Status"}
                </button>

                {/* PNR Status Display */}
                {pnrData && (
                  <div className="mt-6 border-2 border-green-500 rounded-lg p-4 bg-green-50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-800">PNR: {pnrData.pnr}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        pnrData.booking_status === "confirmed" || pnrData.status === "confirmed"
                          ? "bg-green-600 text-white"
                          : pnrData.booking_status === "cancelled" || pnrData.status === "cancelled"
                          ? "bg-red-600 text-white"
                          : "bg-yellow-600 text-white"
                      }`}>
                        {(pnrData.booking_status || pnrData.status || "N/A").toUpperCase()}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Train Number</p>
                          <p className="font-semibold">
                            {pnrData.train_id?.train_number || pnrData.train_number || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Train Name</p>
                          <p className="font-semibold">
                            {pnrData.train_id?.train_name || pnrData.train_name || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">From</p>
                          <p className="font-semibold">{pnrData.from_station || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">To</p>
                          <p className="font-semibold">{pnrData.to_station || "N/A"}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Journey Date</p>
                          <p className="font-semibold">
                            {pnrData.journey_date 
                              ? new Date(pnrData.journey_date).toLocaleDateString('en-IN')
                              : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Class</p>
                          <p className="font-semibold">{pnrData.class_type || "N/A"}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-gray-500 mb-2">Passengers</p>
                        <div className="space-y-2">
                          {pnrData.passengers?.map((passenger, idx) => (
                            <div key={idx} className="bg-white p-3 rounded border border-gray-200">
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="font-semibold">{passenger.name}</p>
                                  <p className="text-sm text-gray-600">
                                    {passenger.age} yrs | {passenger.gender}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm font-semibold text-blue-600">
                                    {passenger.seat_number || passenger.berth_preference || "N/A"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-gray-300">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700 font-semibold">Total Fare:</span>
                          <span className="text-2xl font-bold text-orange-600">
                            ₹{pnrData.total_fare || 0}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Book Ticket Tab */}
            {activeTab === "booking" && (
              <>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">BOOK TICKET</h2>

                {/* From Station */}
                <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">From</label>
              <div className="relative">
                <input
                  type="text"
                  value={fromStation}
                  onChange={handleFromChange}
                  placeholder="Enter source station"
                  className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none"
                />
                {fromSuggestions.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border border-gray-300 rounded shadow-lg mt-1">
                    {fromSuggestions.map((station, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setFromStation(`${station.station_code} - ${station.station_name}`);
                          setFromSuggestions([]);
                        }}
                        className="p-2 hover:bg-blue-50 cursor-pointer"
                      >
                        <span className="font-semibold">{station.station_code}</span> - {station.station_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* To Station */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">To</label>
              <div className="relative">
                <input
                  type="text"
                  value={toStation}
                  onChange={handleToChange}
                  placeholder="Enter destination station"
                  className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none"
                />
                {toSuggestions.length > 0 && (
                  <div className="absolute z-10 w-full bg-white border border-gray-300 rounded shadow-lg mt-1">
                    {toSuggestions.map((station, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setToStation(`${station.station_code} - ${station.station_name}`);
                          setToSuggestions([]);
                        }}
                        className="p-2 hover:bg-blue-50 cursor-pointer"
                      >
                        <span className="font-semibold">{station.station_code}</span> - {station.station_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Date Picker */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Journey Date</label>
              <input
                type="date"
                value={journeyDate}
                onChange={(e) => setJourneyDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none"
              />
            </div>

            {/* Class and Quota */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Class</label>
                <select
                  value={classType}
                  onChange={(e) => setClassType(e.target.value)}
                  className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none"
                >
                  <option>All Classes</option>
                  <option>1AC</option>
                  <option>2AC</option>
                  <option>3AC</option>
                  <option>Sleeper</option>
                  <option>General</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quota</label>
                <select
                  value={quota}
                  onChange={(e) => setQuota(e.target.value)}
                  className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none"
                >
                  <option>GENERAL</option>
                  <option>LADIES</option>
                  <option>TATKAL</option>
                  <option>PREMIUM TATKAL</option>
                </select>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="mb-6 space-y-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={pwdConcession}
                  onChange={(e) => setPwdConcession(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Person With Disability Concession</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={flexibleDate}
                  onChange={(e) => setFlexibleDate(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Flexible With Date</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={availableBerth}
                  onChange={(e) => setAvailableBerth(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Train with Available Berth</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={railwayPass}
                  onChange={(e) => setRailwayPass(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">Railway Pass Concession</span>
              </label>
            </div>

            {/* Search Button */}
            <button
              onClick={handleSearch}
              disabled={loading}
              className="w-full bg-orange-600 text-white py-3 rounded font-semibold text-lg hover:bg-orange-700 disabled:bg-gray-400"
            >
              {loading ? "Searching..." : "Search Available Trains"}
            </button>

            <p className="text-xs text-center text-gray-500 mt-2">
              Showing all available trains. Use filters to refine your search.
            </p>

            {/* Disclaimer */}
            <p className="text-xs text-gray-500 mt-4">
              Please download official IRCTC Rail Connect Apps only from Google Play Store or Apple App Store.
            </p>
              </>
            )}
          </div>

          {/* Right Side - Train Image Background */}
          <div className="relative hidden lg:block rounded-lg overflow-hidden shadow-lg">
            <div 
              className="h-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center"
              style={{
                backgroundImage: "url('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800')",
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              <div className="absolute inset-0 bg-blue-900 bg-opacity-60"></div>
              <div className="relative z-10 text-center text-white p-8">
                <h1 className="text-5xl font-bold mb-4">INDIAN RAILWAY</h1>
                <p className="text-xl">Safety | Security | Punctuality</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search Results Section */}
        {showResults && (
          <div className="mt-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Search Results ({searchResults.length} trains found)
                </h2>
                <button
                  onClick={() => setShowResults(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕ Close
                </button>
              </div>

              {searchResults.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">🚂</div>
                  <p className="text-xl text-gray-600">No trains found for this route</p>
                  <p className="text-sm text-gray-500 mt-2">Try different stations or dates</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {searchResults.map((train) => (
                    <div
                      key={train.train_id || train._id}
                      className="border-2 border-gray-200 rounded-lg p-6 hover:border-orange-500 hover:shadow-lg transition"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                        {/* Train Info */}
                        <div className="lg:col-span-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-xl font-bold text-gray-800">{train.train_name}</h3>
                              <p className="text-gray-600">#{train.train_number}</p>
                              <span className="inline-block mt-2 px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                                {train.train_type}
                              </span>
                            </div>
                          </div>

                          {/* Route Info */}
                          <div className="mt-4 flex items-center gap-4">
                            <div>
                              <p className="text-sm text-gray-500">From</p>
                              <p className="font-semibold">{train.source_station?.name}</p>
                              <p className="text-sm text-gray-600">{train.route_stations?.[0]?.departure_time || "06:00"}</p>
                            </div>
                            <div className="flex-1 text-center">
                              <p className="text-sm text-gray-500">Duration</p>
                              <div className="flex items-center justify-center gap-2 my-1">
                                <div className="h-1 flex-1 bg-gray-300 rounded"></div>
                                <span className="text-xs">🚂</span>
                                <div className="h-1 flex-1 bg-gray-300 rounded"></div>
                              </div>
                              <p className="text-sm font-medium">{train.duration}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">To</p>
                              <p className="font-semibold">{train.destination_station?.name}</p>
                              <p className="text-sm text-gray-600">{train.route_stations?.[train.route_stations.length - 1]?.arrival_time || "18:00"}</p>
                            </div>
                          </div>
                        </div>

                        {/* Availability & Fare */}
                        <div className="lg:col-span-1">
                          <p className="text-sm text-gray-500 mb-2">Available Classes</p>
                          <div className="space-y-1">
                            {train.classes && Object.entries(train.classes)
                              .filter(([_, classInfo]) => classInfo.total_seats > 0)
                              .slice(0, 3)
                              .map(([className, classInfo]) => (
                                <div key={className} className="flex justify-between text-sm">
                                  <span className="font-medium">{className}</span>
                                  <span className="text-green-600">
                                    {classInfo.available_seats > 0 ? `${classInfo.available_seats} seats` : 'Waitlist'}
                                  </span>
                                </div>
                              ))}
                          </div>
                          {train.availability && (
                            <div className="mt-3">
                              <p className="text-lg font-bold text-orange-600">
                                ₹{train.availability.general?.fare || 
                                   (train.classes && Object.values(train.classes).find(c => c.fare > 0)?.fare) || 
                                   500}+
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Select Button */}
                        <div className="lg:col-span-1 flex items-center justify-end">
                          <button
                            onClick={() => handleSelectTrain(train.train_id || train._id)}
                            className="bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-orange-700 transition w-full lg:w-auto"
                          >
                            Select Train →
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Links Section */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded shadow text-center">
            <div className="text-2xl mb-2">🎫</div>
            <div className="font-semibold text-sm">Book Ticket</div>
          </div>
          <div className="bg-white p-4 rounded shadow text-center">
            <div className="text-2xl mb-2">📋</div>
            <div className="font-semibold text-sm">PNR Status</div>
          </div>
          <div className="bg-white p-4 rounded shadow text-center">
            <div className="text-2xl mb-2">🚂</div>
            <div className="font-semibold text-sm">Train Schedule</div>
          </div>
          <div className="bg-white p-4 rounded shadow text-center">
            <div className="text-2xl mb-2">❌</div>
            <div className="font-semibold text-sm">Cancel Ticket</div>
          </div>
        </div>
      </div>
    </div>
  );
}
