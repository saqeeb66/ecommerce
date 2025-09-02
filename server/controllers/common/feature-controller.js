const path = require("path");
const fs = require("fs");
const pool = require("../../config/mysqlPool");

// Add feature image
const addFeatureImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image is required" });
    }

    // Ensure 'uploads/features' folder exists
    const uploadDir = path.join(__dirname, "../../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Get file path relative to project
    const imagePath = `/server/uploads/${req.file.filename}`;

    // Save URL in MySQL
    const [dbResult] = await pool.execute(
      "INSERT INTO features (image) VALUES (?)",
      [imagePath]
    );

    res.status(201).json({
      success: true,
      data: { id: dbResult.insertId, image: imagePath },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Some error occurred!" });
  }
};

// Get all feature images
const getFeatureImages = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT id, image FROM features");

    res.status(200).json({
      success: true,
      data: rows, // URLs point to local uploads
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Some error occurred!" });
  }
};

module.exports = { addFeatureImage, getFeatureImages };
