const express=require("express");
const cors=require("cors");
const bcrypt=require("bcrypt");
const jwt=require("jsonwebtoken");
const mysql = require("mysql2"); 

const app=express();
app.use(cors());
app.use(express.json());

const db =mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "todos"
});

db.connect(err => {
  if (err) {
    console.error("MYSQL bağlantı hatası:", err.message);
  } else {
    console.log("MYSQL'e bağlandı");
  }
});
app.post("/register",async(req,res)=>{
    const{email,password}=req.body;
    console.log("Register isteği alındı",req.body);

    try{
        const hashedpassword= await bcrypt.hash(password,10);
        const sql="INSERT INTO users(email,password) VALUES(?,?)";
        db.query(sql,[email,hashedpassword],(err,result)=>{
            if (err) {
               console.log(err); 
        console.error("MYSQL hatası :", err); 
        return res.status(500).json({ 
          message: "Kayıt sırasında hata oluştu!", 
          error: err.sqlMessage  
        });
      }
      console.log(`Yeni kullanıcı kaydedildi ✅ Mail: ${email}`);
      res.status(201).json({ message: "Kullanıcı başarıyla kaydedildi ✅" });
    });
  } catch (err) {
    console.error("Hashleme hatası :", err);
    res.status(500).json({ message: "Sunucu hatası!" });
  }
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ message: "Server hatası" });
    if (result.length === 0) return res.status(400).json({ message: "Kullanıcı bulunamadı" });

    const user = result[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: "Şifre yanlış" });

    const token = jwt.sign({ id: user.id }, "secret_key", { expiresIn: "1h" });
    res.json({ token });
  });
});
// Middleware: Token doğrulama
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(401).json({ message: "Token gerekli" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, "secret_key", (err, user) => {
    if (err) return res.status(403).json({ message: "Geçersiz token" });
    req.user = user;
    next();
    console.log("Token:", token);

  });
}
// Kullanıcının görevlerini getir
app.get("/todos", authMiddleware, (req, res) => {
  db.query("SELECT * FROM todos WHERE user_id = ?", [req.user.id], (err, result) => {
    if (err) return res.status(500).json({ message: "Veri hatası" });
    res.json(result);
  });
});

// Yeni görev ekle
app.post("/todos", authMiddleware, (req, res) => {
  const { text } = req.body;
  db.query("INSERT INTO todos (user_id, text) VALUES (?, ?)", [req.user.id, text], (err, result) => {
    if (err) return res.status(500).json({ message: "Ekleme hatası" });
    res.json({ id: result.insertId, text, completed: false });
  });
});

// Görev tamamla
app.put("/todos/:id", authMiddleware, (req, res) => {
  db.query("UPDATE todos SET completed = NOT completed WHERE id = ? AND user_id = ?", [req.params.id, req.user.id], (err) => {
    if (err) return res.status(500).json({ message: "Güncelleme hatası" });
    res.json({ message: "Görev güncellendi" });
  });
});

// Backend
app.put("/todos/:id", authMiddleware, (req, res) => {
  const { text } = req.body;
  let sql, params;
  if(text !== undefined){
    sql = "UPDATE todos SET text = ? WHERE id = ? AND user_id = ?";
    params = [text, req.params.id, req.user.id];
  } else {
    sql = "UPDATE todos SET completed = NOT completed WHERE id = ? AND user_id = ?";
    params = [req.params.id, req.user.id];
  }
  db.query(sql, params, (err) => {
    if (err) return res.status(500).json({ message: "Güncelleme hatası" });
    res.json({ message: "Görev güncellendi" });
  });
});


// Görev sil
app.delete("/todos/:id", authMiddleware, (req, res) => {
  db.query("DELETE FROM todos WHERE id = ? AND user_id = ?", [req.params.id, req.user.id], (err) => {
    if (err) return res.status(500).json({ message: "Silme hatası" });
    res.json({ message: "Görev silindi" });
  });
});

app.listen(5000, () => console.log("Server 5000 portunda çalışıyor 🚀"));
