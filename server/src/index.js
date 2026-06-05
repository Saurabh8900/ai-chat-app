import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectDb } from "./db.js";

connectDb()
  .then(() => {
    app.listen(env.port, () => {
      console.log(`AIQuanta API running on ${env.apiUrl}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
