const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("EduFund Backend Running 🚀");
});

app.get("/api/campaigns", (req, res) => {
  res.json([
    {
      id: 1,
      studentName: "Demo Student",
      courseName: "B.Tech",
      collegeName: "Demo College",
      purpose: "Education Fee",
      requiredAmount: 50000,
      raisedAmount: 12000
    }
  ]);
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});