import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login(){
     const [email,setEmail]=useState("");
    const [password,setPassword]=useState("");
    const navigate=useNavigate();

    const handleLogin=async(e)=>{
        e.preventDefault();
        try{
            const res=await axios.post("http://localhost:5000/login",{email,password});
            localStorage.setItem("token",res.data.token);
            navigate("/todos");
        }
        catch(err){
            alert("giriş başarısız");
        }
    };
     return (
    <div>
      <h2>Giriş Yap</h2>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="E-posta"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        /><br />
        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        /><br />
        <button type="submit">Giriş Yap</button>
      </form>
    </div>
  );

}
 export default Login;