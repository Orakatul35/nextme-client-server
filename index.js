const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB URI
const uri = "mongodb+srv://orakajannat658:YKQp6uaY4oQVxZqU@cluster0.xopf3uv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

// MongoClient setup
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
        const listing = req.body;
        const result = await listingsCollection.insertOne(listing);
        res.status(201).send({ success: true, insertedId: result.insertedId });
      } catch (error) {
        console.error(error);
        res.status(500).send({ success: false, error: 'Failed to save listing' });
      }
    });

    // Start server
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });

  } catch (err) {
    console.error(err);
  }
}

run();
