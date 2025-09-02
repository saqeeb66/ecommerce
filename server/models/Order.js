const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Order = sequelize.define(
  "Order",
  {
    user_Id: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cartId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cartItems: {
      type: DataTypes.JSON, // Store array of items as JSON
      allowNull: false,
    },
    addressInfo: {
      type: DataTypes.JSON, // Store address info as JSON object
      allowNull: false,
    },
    orderStatus: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentMethod: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    paymentStatus: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    totalAmount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    orderUpdateDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    paymentId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    payerId: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    timestamps: false, // Optional, depends if you want Sequelize createdAt/updatedAt
  }
);

module.exports = Order;
