const sequelizeMaster = require('./db');
const { getTenantConnection } = require('./tenantManager');

module.exports = async function tenantResolver(req, res, next) {
    try {
        const tenantId = req.headers['x-tenant-id'];
        if (!tenantId) return res.status(400).json({ error: 'Missing x-tenant-id header' });

        // raw query returns [rows, metadata]
        const [rows] = await sequelizeMaster.query(
            'SELECT schema_name FROM tenants WHERE id = :id',
            { replacements: { id: tenantId } }
        );

        if (!rows || rows.length === 0) return res.status(404).json({ error: 'Tenant not found' });

        const schemaName = rows[0].schema_name;
        req.tenantDb = await getTenantConnection(schemaName);
        req.tenant = { id: tenantId, schema: schemaName };
        next();
    } catch (err) {
        console.error('tenantResolver error', err);
        res.status(500).json({ error: 'Tenant resolution error' });
    }
};

