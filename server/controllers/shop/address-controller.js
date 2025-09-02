const pool = require("../../config/mysqlPool");

const addAddress = async (req, res) => {
  try {
    const { userId, address, city, pincode, phone, notes } = req.body;
    if (!userId || !address || !city || !pincode || !phone || !notes) {
      return res.status(400).json({ success: false, message: "Invalid data provided!" });
    }

    const [result] = await pool.execute(
      `INSERT INTO address (userId, address, city, pincode, phone, notes) VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, address, city, pincode, phone, notes]
    );

    res.status(201).json({ success: true, data: { id: result.insertId, userId, address, city, pincode, phone, notes } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

const fetchAllAddress = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ success: false, message: "User id is required!" });

    const [rows] = await pool.execute(`SELECT * FROM address WHERE userId = ?`, [userId]);

    res.status(200).json({ success: true, data: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

const editAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    const formData = req.body;
    if (!userId || !addressId) return res.status(400).json({ success: false, message: "User and address id is required!" });

    // Build SET part dynamically
    const fields = [];
    const values = [];
    for (const key in formData) {
      fields.push(`${key} = ?`);
      values.push(formData[key]);
    }
    values.push(addressId, userId);

    const [result] = await pool.execute(
      `UPDATE address SET ${fields.join(", ")} WHERE id = ? AND userId = ?`,
      values
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Address not found" });

    // Fetch updated address
    const [updatedRows] = await pool.execute(`SELECT * FROM address WHERE id = ?`, [addressId]);

    res.status(200).json({ success: true, data: updatedRows[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

const deleteAddress = async (req, res) => {
  try {
    const { userId, addressId } = req.params;
    if (!userId || !addressId) return res.status(400).json({ success: false, message: "User and address id is required!" });

    const [result] = await pool.execute(
      `DELETE FROM address WHERE id = ? AND userId = ?`,
      [addressId, userId]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ success: false, message: "Address not found" });

    res.status(200).json({ success: true, message: "Address deleted successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Error" });
  }
};

module.exports = { addAddress, fetchAllAddress, editAddress, deleteAddress };
