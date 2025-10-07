require("dotenv").config();
const express = require("express");
const app = express();
const port = process.env.PORT || 5000;
const cors = require("cors");


// middleware
app.use(express.json());
app.use(cors());

const { MongoClient, ServerApiVersion } = require("mongodb");
const uri = `mongodb+srv://${process.env.user}:${process.env.pass}@cluster0.om6unai.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // await client.connect();
    const data = client.db("newsDB").collection("newsCollection");

    // Get all news with search and category filters
    app.get("/news", async (req, res) => {
      try {
        const { search, category } = req.query;

        // Fetch all news from the database first
        let allNews = await data.find().toArray();

        // Filtering by search term
        if (search) {
          const searchText = search.toLowerCase();
          allNews = allNews.filter((newsItem) => {
            const titleMatch = newsItem.title
              ?.toLowerCase()
              .includes(searchText);
            const descriptionMatch = newsItem.description
              ?.toLowerCase()
              .includes(searchText);
            return titleMatch || descriptionMatch;
          });
        }

        // Filtering by category
        if (category) {
          const categoryText = category.toLowerCase();
          allNews = allNews.filter((newsItem) => {
            return (
              newsItem.categories &&
              newsItem.categories
                .map((cat) => cat.toLowerCase())
                .includes(categoryText)
            );
          });
        }

        res.send(allNews);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Failed to load news" });
      }
    });
    // Get a single news item by its ID
   const { ObjectId } = require("mongodb");

   app.get("/news/:id", async (req, res) => {
     try {
       const id = req.params.id;
       let query = {};

       // ✅ Support both ObjectId and plain string IDs
       if (ObjectId.isValid(id)) {
         query = { _id: new ObjectId(id) };
       } else {
         query = { _id: id };
       }

       const newsItem = await data.findOne(query);

       if (!newsItem) {
         return res.status(404).json({ message: "News item not found" });
       }

       res.json(newsItem);
     } catch (error) {
       console.error("Error fetching news by ID:", error);
       res.status(500).json({ message: "Internal server error" });
     }
   });
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Next News Server is Ready.........");
});

app.listen(port, () => {
  console.log("Next News server is running on port ", port);
});
