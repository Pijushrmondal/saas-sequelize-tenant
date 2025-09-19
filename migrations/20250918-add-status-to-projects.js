'use strict';

module.exports = {
    async up(queryInterface, Sequelize, schemaName) {
        // Check lowercase table first
        let tableCheck = await queryInterface.sequelize.query(
            `SELECT to_regclass('"${schemaName}".projects') as table_exists;`
        );

        // If not found, check with capitalized Projects
        if (!tableCheck[0][0].table_exists) {
            tableCheck = await queryInterface.sequelize.query(
                `SELECT to_regclass('"${schemaName}"."Projects"') as table_exists;`
            );
        }

        if (tableCheck[0][0].table_exists) {
            console.log(`🔧 Adding column "status" in ${schemaName}.projects`);
            await queryInterface.addColumn(
                { tableName: 'projects', schema: schemaName }, // Use lowercase by default
                'status',
                { type: Sequelize.STRING, defaultValue: 'active' }
            );
        } else {
            console.log(`⚠️ Skipping migration for ${schemaName}, Projects table does not exist`);
        }
    },

    async down(queryInterface, Sequelize, schemaName) {
        try {
            await queryInterface.removeColumn(
                { tableName: 'projects', schema: schemaName },
                'status'
            );
            console.log(`↩️ Removed column "status" from ${schemaName}.projects`);
        } catch (err) {
            console.log(`⚠️ Could not rollback for ${schemaName}:`, err.message);
        }
    }
};
