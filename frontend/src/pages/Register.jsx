import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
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
    <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow">
      <h2 className="text-2xl font-semibold mb-4">Create account</h2>
      {err && <div className="text-red-500 mb-3">{err}</div>}
      <form className="space-y-2" onSubmit={submit}>
        <input name="fname" placeholder="First name" onChange={change} className="w-full p-2 border rounded" />
        <input name="lname" placeholder="Last name" onChange={change} className="w-full p-2 border rounded" />
        <input name="email" placeholder="Email" onChange={change} className="w-full p-2 border rounded" />
        <input name="password" placeholder="Password" onChange={change} type="password" className="w-full p-2 border rounded" />
        <input name="contacts" placeholder="Contact" onChange={change} className="w-full p-2 border rounded" />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 bg-teal-500 text-white py-2 rounded">Create</button>
        </div>
      </form>
    </div>
  );
}
