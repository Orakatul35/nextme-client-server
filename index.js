const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.xopf3uv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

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
    // await client.connect();
    const db = client.db("roommateFinderDB");
    listingsCollection = db.collection("listings");

    app.get("/", (req, res) => {
      res.send("Roommate Finder Server is running");
    });

    app.get("/listings", async (req, res) => {
      try {
        const listings = await listingsCollection.find().toArray();
        res.send({ success: true, data: listings });
      } catch (err) {
        res.status(500).send({ success: false, message: err.message });
      }
    });

    app.get("/listings-by-username", async (req, res) => {
      const { username } = req.query;
      if (!username) {
        return res.status(400).json({ success: false, message: "Username is required" });
      }
      try {
        const userListings = await listingsCollection.find({ username }).toArray();
        res.json({ success: true, data: userListings });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    app.get("/listings-by-email", async (req, res) => {
      const { email } = req.query;
      if (!email) {
        return res.status(400).json({ success: false, message: "Email is required" });
      }
      try {
        const emailListings = await listingsCollection.find({ email }).toArray();
        res.json({ success: true, data: emailListings });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    app.get("/listings/:id", async (req, res) => {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: "Invalid ID format" });
      }
      try {
        const listing = await listingsCollection.findOne({ _id: new ObjectId(id) });
        if (!listing) {
          return res.status(404).json({ success: false, message: "Listing not found" });
        }
        res.json({ success: true, data: listing });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

   app.post("/listings", async (req, res) => {
      try {
        const data = req.body;
        const result = await listingsCollection.insertOne(data);
        res.json({ success: true, message: "Listing added", id: result.insertedId });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    }); 
  
    app.put("/listings/:id", async (req, res) => {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: "Invalid ID format" });
      }
      try {
        const updateData = req.body;
        const result = await listingsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updateData }
        );
        if (result.matchedCount === 0) {
          return res.status(404).json({ success: false, message: "Listing not found" });
        }
        res.json({ success: true, message: "Listing updated" });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    app.delete("/listings/:id", async (req, res) => {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ success: false, message: "Invalid ID format" });
      }
      try {
        const result = await listingsCollection.deleteOne({ _id: new ObjectId(id) });
        if (result.deletedCount === 1) {
          res.json({ success: true, message: "Listing deleted" });
        } else {
          res.status(404).json({ success: false, message: "Listing not found" });
        }
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}

run();
