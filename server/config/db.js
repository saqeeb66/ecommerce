const { Sequelize } = require("sequelize");

// Create new Sequelize instance
const sequelize = new Sequelize("saree_data", "root", "", {
  host: "localhost",
  dialect: "mysql",
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    freezeTableName: true,
  },
});

module.exports = sequelize;
