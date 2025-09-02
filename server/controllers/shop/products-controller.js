const pool = require("../../config/mysqlPool");

const getFilteredProducts = async (req, res) => {
  try {
    let { category = "", brand = "", sortBy = "price-lowtohigh" } = req.query;

    let whereClauses = [];
    let params = [];

    if (category) {
      const categories = category.split(",");
      whereClauses.push(`category IN (${categories.map(() => "?").join(",")})`);
      params.push(...categories);
    }
    if (brand) {
      const brands = brand.split(",");
      whereClauses.push(`brand IN (${brands.map(() => "?").join(",")})`);
      params.push(...brands);
    }

    let orderBy = "price ASC"; // default sorting
    switch (sortBy) {
      case "price-lowtohigh":
        orderBy = "price ASC";
        break;
      case "price-hightolow":
        orderBy = "price DESC";
        break;
      case "title-atoz":
        orderBy = "title ASC";
        break;
      case "title-ztoa":
        orderBy = "title DESC";
        break;
      default:
        orderBy = "price ASC";
        break;
    }

    const sql = `
      SELECT * FROM product
      ${whereClauses.length ? "WHERE " + whereClauses.join(" AND ") : ""}
      ORDER BY ${orderBy}
    `;

    const [product] = await pool.execute(sql, params);

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      success: false,
      message: "Some error occurred",
    });
  }
};

const getProductDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(`SELECT * FROM product WHERE id = ?`, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found!",
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      success: false,
      message: "Some error occurred",
    });
  }
};

module.exports = { getFilteredProducts, getProductDetails };
