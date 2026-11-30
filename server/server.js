import app  from "./src/app.js"
import dotenv from "dotenv";
import { initDb } from './src/config/db.js';
initDb()
dotenv.config();
const port = process.env.PORT || 3000

app.listen(port, () => {
  console.log(`This app is running on port ${port}`);
})