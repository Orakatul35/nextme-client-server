const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.xopf3uv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// MongoDB client setup
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Declare collections outside so routes can access it
let listingsCollection;

async function run() {
  try {
    // Connect to MongoDB
    await client.connect();
    const db = client.db("roommateFinderDB");
    listingsCollection = db.collection("listings");

    console.log("✅ Connected to MongoDB");

    // Routes
    app.get("/", (req, res) => {
      res.send("✅ Roommate Finder Server is running");
    });

    app.get("/listings", async (req, res) => {
      try {
        const listings = await listingsCollection.find().toArray();
        res.send(listings);
      } catch (err) {
        console.error("❌ Error fetching listings:", err);
        res.status(500).send({ success: false, message: err.message });
      }
    });

    app.post("/listings", async (req, res) => {
      try {
        const data = req.body;
        const result = await listingsCollection.insertOne(data);
        res.send({ success: true, message: "Listing added", id: result.insertedId });
      } catch (err) {
        console.error("❌ Error inserting listing:", err);
        res.status(500).send({ success: false, message: err.message });
      }
    });

    
    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
    });

  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}
run();
