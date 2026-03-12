// App.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5000";

function App() {
  const [token, setToken] = useState("");
  const [professionals, setProfessionals] = useState([]);
  const [form, setForm] = useState({ name: "", role: "", email: "" });

  // Login function
  const login = async () => {
    const res = await axios.post(`${API}/login`, { username: "admin", password: "admin123" });
    setToken(res.data.token);
  };

  // Get professionals
  const fetchProfessionals = async () => {
    const res = await axios.get(`${API}/professionals`, { headers: { Authorization: token } });
    setProfessionals(res.data);
  };

  // Add professional
  const addProfessional = async () => {
    await axios.post(`${API}/professionals`, form, { headers: { Authorization: token } });
    fetchProfessionals();
  };

  // Delete professional
  const deleteProfessional = async (id) => {
    await axios.delete(`${API}/professionals/${id}`, { headers: { Authorization: token } });
    fetchProfessionals();
  };

  useEffect(() => {
    if(token) fetchProfessionals();
  }, [token]);

  return (
    <div style={{ padding: 20 }}>
      {!token ? (
        <button onClick={login}>Login as Admin</button>
      ) : (
        <>
          <h2>Professionals</h2>
          <ul>
            {professionals.map(p => (
              <li key={p.id}>
                {p.name} - {p.role} ({p.email})
                <button onClick={() => deleteProfessional(p.id)}>Delete</button>
              </li>
            ))}
          </ul>
          <h3>Add Professional</h3>
          <input placeholder="Name" onChange={e => setForm({...form, name: e.target.value})} />
          <input placeholder="Role" onChange={e => setForm({...form, role: e.target.value})} />
          <input placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} />
          <button onClick={addProfessional}>Add</button>
        </>
      )}
    </div>
  );
}

export default App;