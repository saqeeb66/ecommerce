const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Product = sequelize.define(
  "Product",
  {
    image1: { type: DataTypes.STRING, allowNull: true },
    image2: { type: DataTypes.STRING, allowNull: true },
    image3: { type: DataTypes.STRING, allowNull: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    category: { type: DataTypes.STRING, allowNull: true },
    brand: { type: DataTypes.STRING, allowNull: true },
    price: { type: DataTypes.FLOAT, allowNull: false },
    salePrice: { type: DataTypes.FLOAT, allowNull: true },
    totalStock: { type: DataTypes.INTEGER, allowNull: true, defaultValue: 0 },
    averageReview: { type: DataTypes.FLOAT, allowNull: true, defaultValue: 0 },
  },
  {
    timestamps: true,
  }
);

module.exports = Product;
