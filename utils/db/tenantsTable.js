import sequelizeMaster from '../../db.js'
export const tenantsTable = async () => {
    try {
        await sequelizeMaster.query(`
            CREATE TABLE IF NOT EXISTS tenants (
                id SERIAL PRIMARY KEY,
                name text NOT NULL,
                schema_name text NOT NULL UNIQUE,
                created_at timestamptz DEFAULT now()
            );
            `);

        console.log('Ensured tenants table exists');
    } catch (err) {
        console.error('Error creating tenants table', err);
        process.exit(1);
    }
}