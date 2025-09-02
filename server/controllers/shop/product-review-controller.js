const pool = require("../../config/mysqlPool");

const addProductReview = async (req, res) => {
  try {
    const { productId, userId, userName, reviewMessage, reviewValue } = req.body;

    // Check if user purchased the product in a confirmed or delivered order
    const [orderRows] = await pool.execute(
      `SELECT o.id FROM orders o
       JOIN order_items oi ON o.id = oi.orderId
       WHERE o.userId = ? AND oi.productId = ? AND o.orderStatus IN ('confirmed', 'delivered')`,
      [userId, productId]
    );

    if (orderRows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You need to purchase product to review it.",
      });
    }

    // Check if user already reviewed this product
    const [existingReviews] = await pool.execute(
      `SELECT id FROM product_reviews WHERE productId = ? AND userId = ?`,
      [productId, userId]
    );
    if (existingReviews.length > 0) {
      return res.status(400).json({
        success: false,
        message: "You already reviewed this product!",
      });
    }

    // Insert new review
    const [insertResult] = await pool.execute(
      `INSERT INTO product_reviews (productId, userId, userName, reviewMessage, reviewValue) VALUES (?, ?, ?, ?, ?)`,
      [productId, userId, userName, reviewMessage, reviewValue]
    );

    // Recalculate average review rating
    const [reviews] = await pool.execute(
      `SELECT reviewValue FROM product_reviews WHERE productId = ?`,
      [productId]
    );
    const totalReviewsLength = reviews.length;
    const averageReview =
      reviews.reduce((sum, r) => sum + r.reviewValue, 0) / totalReviewsLength;

    await pool.execute(`UPDATE products SET averageReview = ? WHERE id = ?`, [averageReview, productId]);

    res.status(201).json({
      success: true,
      data: {
        id: insertResult.insertId,
        productId,
        userId,
        userName,
        reviewMessage,
        reviewValue,
      },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;

    const [reviews] = await pool.execute(
      `SELECT * FROM product_reviews WHERE productId = ?`,
      [productId]
    );

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

module.exports = { addProductReview, getProductReviews };
