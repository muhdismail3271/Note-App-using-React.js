import { useState,useEffect } from "react";


export default function App() {

  const colours = ["bg-gray-200", "bg-yellow-400", "bg-green-400", "bg-blue-400", "bg-pink-400"];

  const [update, setUpdate] = useState({
    title: "",
    content: "",
    tags: "",
    colour: colours[0]
  });

  const [notes, setNotes] = useState(() => {
    const savedNotes = localStorage.getItem("notes");
    return savedNotes ? JSON.parse(savedNotes) : [];
  });
  const [flag, setFlag] = useState(true);
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [sortBy, setSortBy] = useState("");

useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  const filteredNotes = notes
    .filter(n => filter === "all" ? true : filter === "archived" ? n.archived : !n.archived)
    .filter(note =>
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.content.toLowerCase().includes(search.toLowerCase()) ||
      (note.tags || []).some(tag => tag.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a,b) =>{
      if(b.pinned !== a.pinned) return b.pinned - a.pinned;
      if(sortBy === "date") return new Date(b.createdAt) - new Date(a.createdAt);
      if(sortBy === "title") return a.title.localeCompare(b.title);
      if(sortBy === "tags") return b.tags.length - a.tags.length;
      return 0;
    });

  const toggleArchive = (id) => {
    setNotes(notes.map(note =>
      note.id === id
        ? { ...note, archived: !note.archived }
        : note
    ));
  };

  const togglePin = (id) => {
    setNotes(notes.map(note =>
      note.id === id
        ? { ...note, pinned: !note.pinned }
        : note
    ));
  }

  function handleSaveNote() {
    if (!update.content.trim()) {
      setFlag(false);
      return;
    }
    setFlag(true);

    const noteData = {
      id: Date.now(),
      title: update.title,
      content: update.content,
      tags: update.tags.split(",").map(tag => tag.trim()),
      colour: update.colour,
      archived: false,
      pinned: false,
      createdAt: new Date()
    };

    if(editingId){
    setNotes(notes.map(note => 
      note.id === editingId 
      ? { ...noteData, id: editingId, createdAt: note.createdAt } 
      : note));
    setEditingId(null);
    }
    else{
      const newNote = {
        id: Date.now(),
        ...noteData,
        archived: false,
        pinned: false,
        createdAt: new Date(),
      };
      setNotes(prev => [...prev, newNote]);
    }
    setUpdate({
      title: "",
      content: "",
      tags: "",
      colour: colours[0]
    });
  }

  const handleDelete = (id) => {
    if (!confirm("Delete this note?")) return;
    setNotes(notes.filter(note => note.id !== id));
  };

  const handleEdit = (note) => {
    setUpdate({
      title: note.title,
      content: note.content,
      tags: note.tags.join(", "),
      colour: note.colour
    });
    setEditingId(note.id);
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">

      <h1 className="text-4xl font-medium text-white mb-1">Diary Notes</h1>
      <br />
      <div className="position relative p-4 max-w-5xl mx-auto">
        <label htmlFor="Title-note" className="block text-lg font-normal text-white mb-2">
          Title Of Note:
        </label>
        <input
          type="text"
          value={update.title}
          onChange={(e) => setUpdate({ ...update, title: e.target.value })}
          id="Title-note"
          placeholder="Bucket List"
          className="w-full p-2 font-medium border-3 bg-[rgba(192, 132, 252, 0.1)]
            text-[#c084fc] border-[#c084fc] rounded mb-4 focus:outline-none"
        />
        <label htmlFor="Content-note" className="block text-lg font-normal text-white mb-2">
          Content Of Note:
        </label>
        <textarea
          id="Content-note"
          value={update.content}
          onChange={(e) => setUpdate({ ...update, content: e.target.value })}
          placeholder={"-> Learn React \n-> Visit Tokyo  \n-> Buy Koinigsegg Jesko"}
          className="w-full p-2 border-3 bg-[rgba(192, 132, 252, 0.1)]
            text-[#c084fc] border-[#c084fc] rounded mb-4 focus:outline-none "
          rows="5"
        ></textarea>
        <div className="flex gap-2 mb-2">
          {colours.map((colour, index) => (

            <button
              key={index}
              onClick={() => setUpdate({ ...update, colour: colour })}
              className={`w-6 h-6 px-4 py-2 ${colour} cursor-pointer
                transition-all duration-200 ease-in-out
                hover:scale-110 hover:ring-2 hover:ring-black/30
                rounded-full hover:opacity-90 focus:border-3
                focus:border-white focus:outline-none
                ${update.colour === colour ? "ring-2 ring-white/30" : ""} `}
            >
            </button>
          ))}

        </div>
        <label htmlFor="tags" className="block text-lg font-normal text-white mb-2">
          Tags:
        </label>
        <input
          type="text"
          id="tags"
          value={update.tags}
          onChange={(e) => setUpdate({ ...update, tags: e.target.value })}
          placeholder="(comma separated) eg: a, b"
          className="w-full p-2 border-3 bg-[rgba(192, 132, 252, 0.1)] text-[#c084fc]
            border-[#c084fc] rounded mb-4 focus:outline-none"
        />
        {!flag && <p className="text-red-500 mb-4">Content cannot be empty.</p>}
        <button onClick={handleSaveNote}
          className="position absolute top-110 right-4 bg-[#9333ea]
           font-medium text-white py-2 px-4 rounded hover:bg-[#a855f7] focus:outline-none">
          {(editingId) ? "Update Note" : "Save Note"}
        </button>
      </div>
      <div className="pt-15 px-4 max-w-5xl mx-auto flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search note"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full p-2 border-3 bg-[rgba(192, 132, 252, 0.1)] text-[#c084fc]
           rounded border-[#c084fc] focus:outline-none"
        />

        <select 
          name="" id=""
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="p-2 border-3
            bg-[rgba(192, 132, 252, 0.1)] text-[#c084fc]
            rounded border-[#c084fc] focus:outline-none">
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
        </select>

        <select 
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="p-2 border-3 bg-[rgba(192, 132, 252, 0.1)] text-[#c084fc] rounded border-[#c084fc] focus:outline-none">
          <option value="">Sort By</option>
          <option value="date">Date</option>
          <option value="title">Title</option>
          <option value="tags">Tags</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {filteredNotes.length === 0 && <p className="px-4">No notes found</p>}
        {filteredNotes.map(note => (
          <div key={note.id} className={`p-4 rounded ${note.colour} ${note.colour === 'bg-gray-200' ? 'text-black' : 'text-white'}`}>
            <h2
              className={`text-2xl font-medium mb-2`}>
              {note.title}
            </h2>
            <p className="text-xl whitespace-pre-line">{note.content}</p>
            <div className="flex gap-1 text-xs mt-2">
              {note.tags.map((tag, index) => (
                <span key={index} className={`text-sm px-2 py-1 rounded`}>
                 {(tag.length >=1) && `tag: ${tag}`}
                </span>
              ))}
            </div>
            <div className="text-sm mt-2">
              {new Date(note.createdAt).toLocaleString()}
            </div>
            <div
              className="flex gap-1 text-xs mt-2 flex-wrap">
                <button
                  className={`text-sm cursor-pointer transition-all duration-200 ease-in-out hover:scale-110 px-2 py-1 rounded box-shadow-md`}
                  onClick={() => togglePin(note.id)}>
                  {note.pinned ? "Unpin" : "Pin"}
                </button>
                <button
                  className={`text-sm cursor-pointer transition-all duration-200 ease-in-out hover:scale-110 px-2 py-1 rounded box-shadow-md`}
                  onClick={() => toggleArchive(note.id)}>
                  {note.archived ? "Unarchive" : "Archive"}
                </button>
                <button
                  className={`text-sm cursor-pointer transition-all duration-200 ease-in-out hover:scale-110 px-2 py-1 rounded box-shadow-md`}
                  onClick={() => handleDelete(note.id)}>
                  Delete
                </button>
                <button
                  className={`text-sm cursor-pointer transition-all duration-200 ease-in-out hover:scale-110 px-2 py-1 rounded box-shadow-md`}
                  onClick={() => handleEdit(note)}>
                  Edit
                </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
