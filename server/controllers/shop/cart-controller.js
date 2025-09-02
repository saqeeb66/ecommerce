const pool = require("../../config/mysqlPool");

// Add to cart
const addToCart = async (req, res) => {
  try {
    const { user_Id, productId, quantity } = req.body;
    if (!user_Id || !productId || quantity <= 0) {
      return res.status(400).json({ success: false, message: "Invalid data provided!" });
    }

    const [productRows] = await pool.execute("SELECT * FROM product WHERE id = ?", [productId]);
    if (productRows.length === 0) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    // Check if cart exists
    const [cartRows] = await pool.execute("SELECT * FROM cart WHERE user_Id = ?", [user_Id]);
    let cartId;
    if (cartRows.length === 0) {
      const [insertCart] = await pool.execute("INSERT INTO cart (user_Id) VALUES (?)", [user_Id]);
      cartId = insertCart.insertId;
    } else {
      cartId = cartRows[0].id;
    }

    // Check if product already in cart
    const [itemRows] = await pool.execute(
      "SELECT * FROM cart_items WHERE cartId = ? AND productId = ?",
      [cartId, productId]
    );

    if (itemRows.length === 0) {
      await pool.execute(
        "INSERT INTO cart_items (cartId, productId, quantity) VALUES (?, ?, ?)",
        [cartId, productId, quantity]
      );
    } else {
      await pool.execute(
        "UPDATE cart_items SET quantity = quantity + ? WHERE cartId = ? AND productId = ?",
        [quantity, cartId, productId]
      );
    }

    res.status(200).json({ success: true, message: "Added to cart" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error" });
  }
};

// Fetch cart items
const fetchCartItems = async (req, res) => {
  try {
    const { user_Id } = req.params;
    if (!user_Id) return res.status(400).json({ success: false, message: "User id is mandatory!" });

    const [cartRows] = await pool.execute("SELECT id FROM cart WHERE user_Id = ?", [user_Id]);
    if (cartRows.length === 0) return res.status(404).json({ success: false, message: "Cart not found!" });

    const cartId = cartRows[0].id;

    const [items] = await pool.execute(
      `SELECT ci.productId, ci.quantity, p.image, p.title, p.price, p.salePrice
       FROM cart_items ci
       LEFT JOIN product p ON ci.productId = p.id
       WHERE ci.cartId = ?`,
      [cartId]
    );

    res.status(200).json({ success: true, data: { cartId, items } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error" });
  }
};

// Update cart item quantity
const updateCartItemQty = async (req, res) => {
  try {
    const { user_Id, productId, quantity } = req.body;
    if (!user_Id || !productId || quantity <= 0) {
      return res.status(400).json({ success: false, message: "Invalid data provided!" });
    }

    const [cartRows] = await pool.execute("SELECT id FROM cart WHERE user_Id = ?", [user_Id]);
    if (cartRows.length === 0) return res.status(404).json({ success: false, message: "Cart not found!" });

    const cartId = cartRows[0].id;

    const [itemRows] = await pool.execute("SELECT * FROM cart_items WHERE cartId = ? AND productId = ?", [cartId, productId]);
    if (itemRows.length === 0) return res.status(404).json({ success: false, message: "Cart item not present!" });

    await pool.execute("UPDATE cart_items SET quantity = ? WHERE cartId = ? AND productId = ?", [quantity, cartId, productId]);

    res.status(200).json({ success: true, message: "Cart item quantity updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error" });
  }
};

// Delete cart item
const deleteCartItem = async (req, res) => {
  try {
    const { user_Id, productId } = req.params;
    if (!user_Id || !productId) {
      return res.status(400).json({ success: false, message: "Invalid data provided!" });
    }

    const [cartRows] = await pool.execute("SELECT id FROM cart WHERE user_Id = ?", [user_Id]);
    if (cartRows.length === 0) return res.status(404).json({ success: false, message: "Cart not found!" });

    const cartId = cartRows[0].id;

    await pool.execute("DELETE FROM cart_items WHERE cartId = ? AND productId = ?", [cartId, productId]);

    res.status(200).json({ success: true, message: "Cart item deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Error" });
  }
};

module.exports = {
  addToCart,
  fetchCartItems,
  updateCartItemQty,
  deleteCartItem,
};
