const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelizeMaster = new Sequelize(process.env.DATABASE_URL, {
    logging: false,
    sync: true
});

module.exports = sequelizeMaster;
