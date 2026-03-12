const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");

const app = express();
app.use(express.json());
app.use(cors());

const SECRET = "mysecretkey";

const db = mysql.createConnection({
  host: "mysql.railway.internal",                  // Replace with your Railway public proxy domain
  user: "root",                                   // Your MySQL username
  password: "ttheHAFUGhxoSrrENkzTMIDMydEuGmqaK", // Your MySQL password
  database: "railway",                            // Your database name
  port: 3306                                      // Replace with Railway public proxy port (often not 3306)
});

// const db = mysql.createConnection({
//   host: 'localhost',      // ya aapka server host
//   user: 'root',           // DB username
//   password: '',   // DB password
//   database: 'skill',
//   port:"" // DB name

// });
// Simple test route
app.get("/test", (req, res) => {
  console.log(" Test route called!");
  res.json({ message: "Server is working!" });
});

// Test endpoint to check if server is receiving requests CREATE TABLE `users` (
//     `id` INT NOT NULL AUTO_INCREMENT,
//     `name` VARCHAR(100) NOT NULL,
//     `email` VARCHAR(100) NOT NULL UNIQUE,
//     `password` VARCHAR(255) NOT NULL,
//     `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
//     `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     PRIMARY KEY (`id`)
// );
app.use((req, res, next) => {
  console.log(` ${req.method} ${req.url} - ${new Date().toISOString()}`);
  next();
});

// JWT MIDDLEWARE
const auth = (req,res,next)=>{
  console.log("=== AUTH MIDDLEWARE CALLED ===")
  console.log("Method:", req.method)
  console.log("URL:", req.url)
  
  const token = req.headers.authorization?.split(" ")[1];

  if(!token) {
    console.log("No token found");
    return res.json({message:"no token"});
  }

  try{
    const user = jwt.verify(token,SECRET);
    console.log("Token verified, user:", user);
    req.user = user;
    next();
  }catch(err){
    console.log("Token verification failed:", err.message);
    res.json({message:"invalid token"});
  }
};



// SIGNUP
app.post("/signup", (req, res) => {
  const {name,email,password} = req.body;

  const hash = bcrypt.hashSync(password,10);

  db.query(
    "INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)",
    [name,email,hash,'user'],
    ()=> res.json({message:"user created"})
  );
});



// LOGIN
app.post("/login",(req,res)=>{
   const {email,password} = req.body;

  db.query("SELECT * FROM users WHERE email=?", [email], (err,data)=>{

    const user = data[0];

    if(!user || !bcrypt.compareSync(password,user.password))
      return res.json({message:"invalid login"});

    const token = jwt.sign(
      {id:user.id, role:user.role},
      SECRET,
      {expiresIn:"1h"}
    );

    res.json({token, role:user.role || 'user'});

  });
  
});



// CREATE USER
app.post("/users",auth,(req,res)=>{
  const {name,email,password} = req.body;

  db.query(
    "INSERT INTO users(name,email,password) VALUES(?,?,?)",
    [name,email,password],
    ()=>res.json({message:"user added"})
  );
});



// READ USERS
app.get("/users",auth,(req,res)=>{
  db.query("SELECT * FROM users",(err,result)=>{
    res.json(result);
  });
});



// UPDATE USER
app.put("/users/:id",auth,(req,res)=>{
  console.log("=== UPDATE USER CALLED ===")
  const {name,email} = req.body;
  console.log("User ID:", req.params.id)
  console.log("Full params:", req.params)
  console.log("Request body:", req.body)

  db.query(
    "UPDATE users SET name=?,email=? WHERE id=?",
    [name,email,req.params.id],
    ()=>res.json({message:"user updated"})
  );
});



// DELETE USER
app.delete("/users/:id",auth,(req,res)=>{
  db.query(
    "DELETE FROM users WHERE id=?",
    [req.params.id],
    ()=>res.json({message:"user deleted"})
  );
});


app.listen(3000,()=>console.log("server running"));