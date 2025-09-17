import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";


function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate=useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/register", { email, password });
      alert("Kayıt başarılı! Giriş yapabilirsin.");
      navigate("/login");
    } catch (err) {
      alert("Kayıt hatası!");
      console.log(err); // Hata detayını görmek için
    }
  };

  return (
    <div>
      <h2>Kayıt Ol</h2>
      <form onSubmit={handleRegister}>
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
        <button type="submit">Kayıt Ol</button>
        <button onClick={()=>navigate("/login")}>Giriş Yap

        </button>
      </form>
    </div>
  );
}

export default Register;
