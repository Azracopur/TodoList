import axios from "axios";
import { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './TodoList.css';


function TodoList(){
    const[todos,setTodos]=useState([]);
    const[text,setText]=useState("");
    const[error,setError]=useState("");
    const[editId,setEditId]=useState(null);
    const[editText,setEditText]=useState("");



    const token=localStorage.getItem("token");

    //görevlerr
    useEffect(() => {
  const fetchTodos = async () => {
    if (!token) return; // token yoksa çık
    try {
      const res = await axios.get("http://localhost:5000/todos", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTodos(res.data);
      setError("");
    } catch (err) {
      console.error(err); 
      setError("verler alınamadı ");
     
    }
  };

  fetchTodos();
}, [token]);


    //Görev Ekle 
    const addTodo=async(e)=>{
        e.preventDefault();
        if(!text.trim()) return;
        try{
            const res=await axios.post("http://localhost:5000/todos",{text},{headers:{Authorization: `Bearer ${token}`}});
            setTodos([...todos,res.data]);
            setText("");
            setError("");
            //fetchTodos();
        }catch(err){
            console.error(err);
            setError("görev eklenemedi");
        }
    };
     // Görev tamamla
  const toggleTodo = async (id) => {
    await axios.put(`http://localhost:5000/todos/${id}`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  // Görev sil
  const deleteTodo = async (id) => {
    await axios.delete(`http://localhost:5000/todos/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTodos(todos.filter(t => t.id !== id));
  };

  const updateTodo = async (id, newText) => {
  try {
    await axios.put(`http://localhost:5000/todos/${id}`, { text: newText }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setTodos(todos.map(t => t.id === id ? { ...t, text: newText } : t));
  } catch (err) {
    console.error(err);
    setError("Güncelleme başarısız");
  }
};


  return (
    <div className="todo-container">
      <h2>Yapılacaklar Listesi</h2>
      <form onSubmit={addTodo}>
        <input
          type="text"
          placeholder="Yeni görev..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit">Ekle</button>
      </form>
      <ul>
  {todos.map(todo => (
    <li key={todo.id}>
      {editId === todo.id ? (
        <>
          <input 
            type="text" 
            value={editText} 
            onChange={(e) => setEditText(e.target.value)} 
          />
          <button onClick={() => { updateTodo(todo.id, editText); setEditId(null); }}>Kaydet</button>
          <button onClick={() => setEditId(null)}>İptal</button>
        </>
      ) : (
        <>
          <span
            style={{ textDecoration: todo.completed ? "line-through" : "none" }}
            onClick={() => toggleTodo(todo.id)}
          >
            {todo.text}
          </span>
          <button onClick={() => { setEditId(todo.id); setEditText(todo.text); }}>Düzenle</button>
          <button onClick={() => deleteTodo(todo.id)}>Sil</button>
        </>
      )}
    </li>
  ))}
</ul>

      {error && <div style={{ color: "red" }}>{error}</div>}
    </div>
    

  );
}
export default TodoList;