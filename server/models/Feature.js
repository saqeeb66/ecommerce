const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Feature = sequelize.define(
  "Feature",
  {
    image: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = Feature;
