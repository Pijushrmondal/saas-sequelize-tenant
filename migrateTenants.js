// migrateTenantsSafe.js
const { Sequelize } = require('sequelize');
const sequelizeMaster = require('./db');
const migration = require('./migrations/20250918-add-status-to-projects.js');
const { getTenantConnection } = require('./tenantManager.js');

async function runSafeMigration() {
    const migratedTenants = [];
    const [tenants] = await sequelizeMaster.query('SELECT schema_name FROM tenants');

    try {
        for (const tenant of tenants) {
            const schemaName = tenant.schema_name;
            console.log(`🚀 Migrating schema: ${schemaName}`);

            // Bootstrap schema tables if needed
            const tenantDb = await getTenantConnection(schemaName);
            await tenantDb.sequelize.sync({ schema: schemaName });

            // Use tenant-aware queryInterface
            const queryInterface = tenantDb.sequelize.getQueryInterface();

            // Run migration
            await migration.up(queryInterface, Sequelize, schemaName);

            migratedTenants.push(schemaName);
            console.log(`✅ Up migration done for ${schemaName}`);
        }

        console.log("🎉 All tenants migrated successfully!");
        process.exit(0);

    } catch (err) {
        console.error("❌ Migration failed:", err);

        // Rollback in reverse order
        for (const schemaName of migratedTenants.reverse()) {
            try {
                console.log(`↩️ Rolling back schema: ${schemaName}`);
                const tenantDb = await getTenantConnection(schemaName);
                const queryInterface = tenantDb.sequelize.getQueryInterface();
                await migration.down(queryInterface, Sequelize, schemaName);
                console.log(`✅ Down migration done for ${schemaName}`);
            } catch (rollbackErr) {
                console.error(`⚠️ Rollback failed for ${schemaName}:`, rollbackErr);
            }
        }

        process.exit(1);
    }
}

runSafeMigration();
