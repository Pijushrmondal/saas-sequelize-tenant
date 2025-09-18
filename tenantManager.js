const { Sequelize, DataTypes } = require('sequelize');
const sequelizeMaster = require('./db');

const tenantConnections = new Map();

async function createTenantSchema(schemaName) {
    const safeSchemaName = schemaName.toLowerCase();
    if (!/^[a-z0-9_]+$/.test(safeSchemaName)) {
        throw new Error("Invalid schema name");
    }
    await sequelizeMaster.query(`CREATE SCHEMA IF NOT EXISTS "${safeSchemaName}"`);
    return safeSchemaName;
}

async function getTenantConnection(schemaName) {
    if (tenantConnections.has(schemaName)) {
        return tenantConnections.get(schemaName);
    }

    const sequelize = new Sequelize(process.env.DATABASE_URL, {
        logging: false,
        define: { schema: schemaName },
        pool: { max: 5, min: 0, idle: 10000 },
    });

    // Load models
    const User = require('./models/user')(sequelize, DataTypes);
    const Project = require('./models/project')(sequelize, DataTypes);

    try {
        if (process.env.NODE_ENV !== 'production') {
            await sequelize.sync({ alter: true });
        } else {
            await sequelize.sync(); // or migrations in prod
        }
    } catch (err) {
        console.error(`Failed to sync models for schema ${schemaName}`, err);
        throw err;
    }

    const tenantDb = { sequelize, models: { User, Project } };
    tenantConnections.set(schemaName, tenantDb);

    return tenantDb;
}

module.exports = { createTenantSchema, getTenantConnection };
