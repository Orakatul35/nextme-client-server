const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = 3000; // Listening on 3000 as you wanted

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI (be sure to hide sensitive info in production)
const uri = "mongodb+srv://orakajannat658:YKQp6uaY4oQVxZqU@cluster0.xopf3uv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let listingsCollection;

async function run() {
  try {
    await client.connect();
    const db = client.db("roommateFinder");
    listingsCollection = db.collection("listings");

    console.log("✅ Connected to MongoDB");

    // Root route
    app.get('/', (req, res) => {
      res.send('🚀 Roommate Finder API is running!');
    });

    // POST - Add a new listing
    app.post('/listings', async (req, res) => {
      try {
        console.log("POST /listings body:", req.body); // Debug log

        const {
          title,
          location,
          rent,
          contactInfo,
          username,
          photoUrl,
          description,
          availability = "Available",
          roomType = "Single",
          lifestyle = ""
        } = req.body;

        if (!title || !location || !rent || !contactInfo) {
          return res.status(400).json({
            success: false,
            message: "Missing required fields: title, location, rent, or contactInfo"
          });
        }

        const listing = {
          title,
          location,
          rent,
          contactInfo,
          username: username || "Anonymous",
          photoUrl: photoUrl || "",
          description: description || "",
          availability,
          roomType,
          lifestyle,
          createdAt: new Date()
        };

        const result = await listingsCollection.insertOne(listing);

        res.status(201).json({
          success: true,
          insertedId: result.insertedId,
          message: "Listing added successfully!"
        });

      } catch (error) {
        console.error("❌ Error inserting listing:", error);
        res.status(500).json({
          success: false,
          message: "Failed to save listing",
          error: error.message
        });
      }
    });

    // GET - Retrieve all listings
    app.get('/listings', async (req, res) => {
      try {
        const listings = await listingsCollection.find().toArray();
        res.json({
          success: true,
          data: listings
        });
      } catch (error) {
        console.error("❌ Error fetching listings:", error);
        res.status(500).json({
          success: false,
          message: "Failed to fetch listings",
          error: error.message
        });
      }
    });

    app.listen(port, () => {
      console.log(`🌐 Server is running on port ${port}`);
    });

  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
}

run();
