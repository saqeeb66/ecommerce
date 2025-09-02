const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { addFeatureImage, getFeatureImages } = require("../../controllers/common/feature-controller");

// Storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "/server/uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  }
});

const upload = multer({ storage });

router.post("/add", upload.single("image"), addFeatureImage);
router.get("/", getFeatureImages);

module.exports = router;
