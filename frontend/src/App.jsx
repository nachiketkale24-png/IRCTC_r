import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TrainDetails from "./pages/TrainDetails";
import Book from "./pages/Book";
import MyTickets from "./pages/MyTickets";
import Admin from "./pages/Admin";
import RequireAuth from "./components/RequireAuth";

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public train details - no auth required for viewing */}
          <Route path="/train/:trainId" element={<TrainDetails />} />

          <Route path="/book/:trainId" element={
            <RequireAuth>
              <Book />
            </RequireAuth>
          } />

          <Route path="/my-tickets" element={
            <RequireAuth>
              <MyTickets />
            </RequireAuth>
          } />

          <Route path="/admin" element={
            <RequireAuth adminOnly>
              <Admin />
            </RequireAuth>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
