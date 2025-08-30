import React, { useContext, useState } from "react";
import "../styles/Hero.css";
import { Context } from "../main";
import Notes from "../pages/ToDo"; // Agar aapne ToDo component bana rakha hai

const Hero = () => {
  const { user } = useContext(Context);
  const [notes, setNotes] = useState(["Note 1", "Note 2"]);
  const [newNote, setNewNote] = useState("");

  const handleAddNote = () => {
    if (newNote.trim()) {
      setNotes([...notes, newNote]);
      setNewNote("");
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="user-info">
          <h2>Welcome, {user ? user.name : "Jonas Kahnwald"}!</h2>
          <p>Email: {user ? user.email : "xxxxxx@xxx.com"}</p>
        </div>
      </div>

      

      {/* Agar ToDo component use karna ho */}
      <Notes />
    </div>
  );
};

export default Hero;
