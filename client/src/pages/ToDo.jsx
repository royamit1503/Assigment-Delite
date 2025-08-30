import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/ToDo.css";

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");

  // 🔹 Load notes from localStorage + backend
  useEffect(() => {
    const storedNotes = JSON.parse(localStorage.getItem("notes")) || [];
    setNotes(storedNotes);

    // Backend fetch
    axios.get("http://localhost:5000/api/notes")
      .then(res => {
        setNotes(res.data);
        localStorage.setItem("notes", JSON.stringify(res.data));
      })
      .catch(err => console.log(err));
  }, []);

  // 🔹 Add Note
  const handleAddNote = () => {
    if (!newNote.trim()) return;

    const updatedNotes = [...notes, { text: newNote }];
    setNotes(updatedNotes);
    localStorage.setItem("notes", JSON.stringify(updatedNotes));

    // Backend save
    axios.post("http://localhost:5000/api/notes", { text: newNote })
      .then(() => console.log("Note saved to DB"))
      .catch(err => console.log(err));

    setNewNote("");
  };

  // 🔹 Delete Note
  const handleDeleteNote = (index, id) => {
    const updatedNotes = notes.filter((_, i) => i !== index);
    setNotes(updatedNotes);
    localStorage.setItem("notes", JSON.stringify(updatedNotes));

    // Backend delete
    axios.delete(`http://localhost:5000/api/notes/${id}`)
      .then(() => console.log("Note deleted"))
      .catch(err => console.log(err));
  };

  return (
    <div className="notes-container">
      <h2>My Notes</h2>

      <div className="input-section">
        <input
          type="text"
          placeholder="Write a note..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
        />
        <button onClick={handleAddNote}>Add Note</button>
      </div>

      <ul className="notes-list">
        {notes.map((note, index) => (
          <li key={note._id || index} className="note-item">
            <span>{note.text}</span>
            <button
              className="delete-btn"
              onClick={() => handleDeleteNote(index, note._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Notes;
