const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    return sequelize.define('Project', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false
        },
        data: {
            type: DataTypes.JSONB,
            defaultValue: {}
        }
    }, {
        tableName: 'projects',
        timestamps: true
    });
};

