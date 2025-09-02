const pool = require("../../config/mysqlPool");

// Helper to insert order and order items in a transaction
async function insertOrderWithItems(connection, orderData, cartItems) {
  const [result] = await connection.execute(
    `INSERT INTO orders 
      (userId, cartId, addressInfo, orderStatus, paymentMethod, paymentStatus, totalAmount, orderDate, orderUpdateDate, paymentId, payerId) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      orderData.userId,
      orderData.cartId,
      JSON.stringify(orderData.addressInfo), // serialize JSON address info
      orderData.orderStatus,
      orderData.paymentMethod,
      orderData.paymentStatus,
      orderData.totalAmount,
      orderData.orderDate,
      orderData.orderUpdateDate,
      orderData.paymentId,
      orderData.payerId,
    ]
  );
  const orderId = result.insertId;

  for (const item of cartItems) {
    await connection.execute(
      `INSERT INTO order_items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)`,
      [orderId, item.productId, item.quantity, item.price]
    );
  }
  return orderId;
}

const createOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentMethod,
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      paymentId,
      payerId,
      cartId,
    } = req.body;

    // Build PayPal payment JSON
    const create_payment_json = {
      intent: "sale",
      payer: { payment_method: "paypal" },
      redirect_urls: {
        return_url: "http://localhost:5173/shop/paypal-return",
        cancel_url: "http://localhost:5173/shop/paypal-cancel",
      },
      transactions: [
        {
          item_list: {
            items: cartItems.map((item) => ({
              name: item.title,
              sku: item.productId,
              price: item.price.toFixed(2),
              currency: "USD",
              quantity: item.quantity,
            })),
          },
          amount: {
            currency: "USD",
            total: totalAmount.toFixed(2),
          },
          description: "description",
        },
      ],
    };

    paypal.payment.create(create_payment_json, async (error, paymentInfo) => {
      if (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: "Error while creating paypal payment" });
      }

      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();

        // Insert order and items
        const orderId = await insertOrderWithItems(connection, {
          userId,
          cartId,
          addressInfo,
          orderStatus,
          paymentMethod,
          paymentStatus,
          totalAmount,
          orderDate,
          orderUpdateDate,
          paymentId,
          payerId,
        }, cartItems);

        await connection.commit();

        const approvalURL = paymentInfo.links.find(link => link.rel === "approval_url").href;

        res.status(201).json({
          success: true,
          approvalURL,
          orderId,
        });
      } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ success: false, message: "Error saving order" });
      } finally {
        connection.release();
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Some error occurred!" });
  }
};

const capturePayment = async (req, res) => {
  try {
    const { paymentId, payerId, orderId } = req.body;

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [orderRows] = await connection.execute(`SELECT * FROM orders WHERE id = ?`, [orderId]);
      if (orderRows.length === 0) {
        connection.release();
        return res.status(404).json({ success: false, message: "Order cannot be found" });
      }

      // Update order payment and status
      await connection.execute(
        `UPDATE orders SET paymentStatus = ?, orderStatus = ?, paymentId = ?, payerId = ? WHERE id = ?`,
        ["paid", "confirmed", paymentId, payerId, orderId]
      );

      // Get order items
      const [items] = await connection.execute(`SELECT productId, quantity FROM order_items WHERE orderId = ?`, [orderId]);

      // Update product stock
      for (const item of items) {
        const [productRows] = await connection.execute(`SELECT totalStock, title FROM product WHERE id = ?`, [item.productId]);
        if (productRows.length === 0) {
          await connection.rollback();
          connection.release();
          return res.status(404).json({ success: false, message: `Product not found for id ${item.productId}` });
        }
        const product = productRows[0];
        if (product.totalStock < item.quantity) {
          await connection.rollback();
          connection.release();
          return res.status(400).json({ success: false, message: `Not enough stock for product ${product.title}` });
        }
        await connection.execute(`UPDATE products SET totalStock = totalStock - ? WHERE id = ?`, [item.quantity, item.productId]);
      }

      // Delete cart after order confirmed
      await connection.execute(`DELETE FROM cart WHERE id = ?`, [orderRows[0].cartId]);

      await connection.commit();
      connection.release();

      res.status(200).json({ success: true, message: "Order confirmed", data: orderRows[0] });
    } catch (err) {
      await connection.rollback();
      connection.release();
      console.error(err);
      res.status(500).json({ success: false, message: "Some error occurred!" });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Some error occurred!" });
  }
};

const getAllOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const [orders] = await pool.execute(`SELECT * FROM orders WHERE userId = ?`, [userId]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: "No orders found!" });
    }

    res.status(200).json({ success: true, data: orders });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Some error occurred!" });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const [orders] = await pool.execute(`SELECT * FROM orders WHERE id = ?`, [id]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: "Order not found!" });
    }

    res.status(200).json({ success: true, data: orders[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Some error occurred!" });
  }
};

module.exports = { createOrder, capturePayment, getAllOrdersByUser, getOrderDetails };
