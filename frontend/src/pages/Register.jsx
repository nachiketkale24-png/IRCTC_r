import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

export default function Register(){
  const [form, setForm] = useState({ fname:"", lname:"", email:"", password:"", age:"", contacts:"" });
  const [err, setErr] = useState("");
  const nav = useNavigate();

  const change = e => setForm(s => ({ ...s, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setErr("");
    try {
      const res = await api.post("/api/auth/register", form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      nav("/");
    } catch (e) {
      setErr(e.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-900 rounded-full mb-4">
            <span className="text-white font-bold text-xl">IR</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">IRCTC Registration</h2>
          <p className="text-gray-600 text-sm">Create your account to book tickets</p>
        </div>

        {err && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mb-4 rounded">
            {err}
          </div>
        )}

        <form className="space-y-4" onSubmit={submit}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">First Name</label>
              <input 
                name="fname" 
                placeholder="First name" 
                onChange={change} 
                value={form.fname}
                className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none" 
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Last Name</label>
              <input 
                name="lname" 
                placeholder="Last name" 
                onChange={change} 
                value={form.lname}
                className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none" 
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
            <input 
              name="email" 
              type="email"
              placeholder="Enter your email" 
              onChange={change} 
              value={form.email}
              className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none" 
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
            <input 
              name="password" 
              type="password"
              placeholder="Create a password" 
              onChange={change} 
              value={form.password}
              className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none" 
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Age</label>
              <input 
                name="age" 
                type="number"
                placeholder="Age" 
                onChange={change} 
                value={form.age}
                className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none" 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Contact</label>
              <input 
                name="contacts" 
                placeholder="Mobile number" 
                onChange={change} 
                value={form.contacts}
                className="w-full p-3 border-2 border-gray-300 rounded focus:border-blue-600 focus:outline-none" 
              />
            </div>
          </div>

          <div className="flex items-center text-sm">
            <input type="checkbox" className="mr-2" required />
            <span className="text-gray-600">
              I agree to IRCTC <a href="#" className="text-blue-600 hover:underline">Terms & Conditions</a>
            </span>
          </div>

          <button 
            type="submit" 
            className="w-full bg-green-600 text-white py-3 rounded font-semibold text-lg hover:bg-green-700 transition"
          >
            REGISTER
          </button>

          <div className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="text-blue-600 hover:underline font-semibold">
              Login Now
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
