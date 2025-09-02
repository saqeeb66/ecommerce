const Product = require("../../models/Product");

const pickProductFields = (body) => {
  const {
    title,
    description,
    price,
    salePrice,
    totalStock,
    category,
    brand,
  } = body;
  return {
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(price !== undefined && { price }),
    ...(salePrice !== undefined && { salePrice }),
    ...(totalStock !== undefined && { totalStock }),
    ...(category !== undefined && { category }),
    ...(brand !== undefined && { brand }),
  };
};

// Helper to get Multer uploaded images from req.files
const getUploadedImages = (files) => ({
  image1: files.image1?.[0]?.filename ? `http://localhost:5000/server/uploads/${files.image1[0].filename}` : undefined,
  image2: files.image2?.[0]?.filename ? `http://localhost:5000/server/uploads/${files.image2[0].filename}` : undefined,
  image3: files.image3?.[0]?.filename ? `http://localhost:5000/server/uploads/${files.image3[0].filename}` : undefined,
});

const addProduct = async (req, res) => {
  try {
    const payload = pickProductFields(req.body);
    const imageFields = getUploadedImages(req.files || {});
    const newProduct = await Product.create({ ...payload, ...imageFields });
    res.status(201).json({ success: true, data: newProduct });
  } catch (e) {
    console.error("addProduct error:", e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

const fetchAllProducts = async (req, res) => {
  try {
    const products = await Product.findAll({ order: [["id", "DESC"]] });
    res.status(200).json({ success: true, data: products });
  } catch (e) {
    console.error("fetchAllProducts error:", e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

const editProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid id" });

    const payload = pickProductFields(req.body);
    const imageFields = getUploadedImages(req.files || {});

    // If you want to allow unset/removal, handle empty string/null
    Object.keys(imageFields).forEach(key => {
      if (req.body[key] === "" || req.body[key] === null) {
        imageFields[key] = null;
      }
    });

    const [updatedCount] = await Product.update(
      { ...payload, ...imageFields },
      { where: { id } }
    );

    if (!updatedCount) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const updatedProduct = await Product.findByPk(id);
    res.status(200).json({ success: true, data: updatedProduct });
  } catch (e) {
    console.error("editProduct error:", e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid id" });

    const deleted = await Product.destroy({ where: { id } });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (e) {
    console.error("deleteProduct error:", e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

module.exports = { addProduct, fetchAllProducts, editProduct, deleteProduct };
