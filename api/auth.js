import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const client = new MongoClient(process.env.MONGO_URI);

export default async function handler(req, res) {
  await client.connect();
  const db = client.db("loginDB");
  const users = db.collection("adminUsers");

  // Register endpoint
  if (req.method === "POST" && req.url === "/register") {
    const { fullname, email, password } = req.body;

    if (!fullname || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existed = await users.findOne({ email });
    if (existed) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);

    await users.insertOne({
      fullname,
      email,
      password: hashed
    });

    return res.status(200).json({ message: "Registered Successfully" });
  }

  // Login endpoint
  if (req.method === "POST" && req.url === "/login") {
    const { email, password } = req.body;

    const user = await users.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Wrong Password" });

    return res.status(200).json({ message: "Login Successful" });
  }

  return res.status(404).json({ message: "Route not found" });
}
