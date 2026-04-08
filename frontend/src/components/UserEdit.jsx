import { useState } from "react";
import api from "../services/api";

export default function UserEdit({ user, refresh }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const updateUser = async () => {
    try {
      await api.put(`/admin/users/${user.id}`, {
        name,
        email
      });

      alert("Updated Successfully");
      refresh();
    } catch (err) {
      console.error(err);
      alert("Error updating");
    }
  };

  return (
    <div style={{ border: "1px solid gray", padding: 10, margin: 10 }}>
      <input value={name} onChange={e => setName(e.target.value)} />
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <button onClick={updateUser}>Update</button>
    </div>
  );
}