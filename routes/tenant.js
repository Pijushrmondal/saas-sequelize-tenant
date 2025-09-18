const express = require('express');
const router = express.Router();
const sequelizeMaster = require('../db');
const { createTenantSchema, getTenantConnection } = require('../tenantManager');

router.post('/', async (req, res) => {
    const transaction = await sequelizeMaster.transaction();
    try {
        const { name } = req.body;
        if (!name) return res.status(400).json({ error: 'Missing name' });

        // 1) Insert tenant metadata first (get id)
        const [result] = await sequelizeMaster.query(
            `INSERT INTO tenants (name, schema_name)
             VALUES (:name, :schema)
             RETURNING id, schema_name`,
            {
                replacements: { name, schema: 'temp' }, // placeholder schema
                transaction
            }
        );

        const tenant = result[0];
        const id = tenant.id;
        const schemaName = `tenant_${id}`;

        // 2) Update schema_name with real value
        await sequelizeMaster.query(
            `UPDATE tenants SET schema_name = :schema WHERE id = :id`,
            { replacements: { schema: schemaName, id }, transaction }
        );

        // 3) Create schema
        await createTenantSchema(schemaName);

        // 4) Initialize models/tables in this schema
        await getTenantConnection(schemaName);

        await transaction.commit();
        res.json({ id, schema: schemaName });
    } catch (err) {
        await transaction.rollback();
        console.error('create tenant error', err);
        res.status(500).json({ error: 'Failed to create tenant' });
    }
});

module.exports = router;
