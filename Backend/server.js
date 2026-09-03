import "dotenv/config";
import app from "./app.js";
import seedAdmin from "./seed/seedAdmin.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 7000;

// Start server
app.listen(PORT, async () => {
  console.log(`Server Running on Port ${PORT}`);
  try {
    await connectDB();
    await seedAdmin();
  } catch (err) {
    console.error("Initialization error:", err.message);
  }
});
