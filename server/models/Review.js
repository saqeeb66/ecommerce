const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ProductReview = sequelize.define(
  "ProductReview",
  {
    productId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    userName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    reviewMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    reviewValue: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = ProductReview;
