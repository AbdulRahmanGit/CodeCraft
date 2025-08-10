// Write your Express API here
const express = require("express");
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-memory storage for posts (in a real app, you'd use a database)
let posts = [
  {
    id: 1,
    title: "First Post",
    content: "This is the content of the first post",
    author: "John Doe",
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    title: "Second Post", 
    content: "This is the content of the second post",
    author: "Jane Smith",
    createdAt: new Date().toISOString()
  }
];

let nextId = 3;

// Define your routes here

// GET /posts - Get all posts
app.get("/posts", (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: posts,
      count: posts.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

// GET /posts/:id - Get a single post
app.get("/posts/:id", (req, res) => {
  try {
    const post = posts.find(p => p.id === parseInt(req.params.id));
    
    if (!post) {
      return res.status(404).json({
        success: false,
        error: "Post not found"
      });
    }
    
    res.status(200).json({
      success: true,
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

// POST /posts - Create a new post
app.post("/posts", (req, res) => {
  try {
    const { title, content, author } = req.body;
    
    // Validation
    if (!title || !content || !author) {
      return res.status(400).json({
        success: false,
        error: "Please provide title, content, and author"
      });
    }
    
    const newPost = {
      id: nextId++,
      title,
      content,
      author,
      createdAt: new Date().toISOString()
    };
    
    posts.push(newPost);
    
    res.status(201).json({
      success: true,
      data: newPost
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

// PUT /posts/:id - Update a post
app.put("/posts/:id", (req, res) => {
  try {
    const { title, content, author } = req.body;
    const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
    
    if (postIndex === -1) {
      return res.status(404).json({
        success: false,
        error: "Post not found"
      });
    }
    
    // Update the post
    posts[postIndex] = {
      ...posts[postIndex],
      title: title || posts[postIndex].title,
      content: content || posts[postIndex].content,
      author: author || posts[postIndex].author,
      updatedAt: new Date().toISOString()
    };
    
    res.status(200).json({
      success: true,
      data: posts[postIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

// DELETE /posts/:id - Delete a post
app.delete("/posts/:id", (req, res) => {
  try {
    const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
    
    if (postIndex === -1) {
      return res.status(404).json({
        success: false,
        error: "Post not found"
      });
    }
    
    const deletedPost = posts.splice(postIndex, 1)[0];
    
    res.status(200).json({
      success: true,
      data: deletedPost,
      message: "Post deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error"
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: "Something went wrong!"
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found"
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app; 