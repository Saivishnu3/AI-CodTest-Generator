import connectDB from "./config/db.js";
import "dotenv/config";
import express from "express";
import cors from "cors";
import aiRoutes from "./routes/aiRoutes.js";
import submissionRoutes from "./routes/submissionRoutes.js";

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

app.use(express.urlencoded({ extended: true}));

app.get("/", (req, res) => {
    res.send("AI-CodTest-Generator API is running");
});

app.use("/api/ai", aiRoutes);
app.use("/api/submissions", submissionRoutes); 

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});


};

startServer();