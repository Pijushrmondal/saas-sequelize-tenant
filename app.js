require('dotenv').config();
const express = require('express');

const tenantRoutes = require('./routes/tenant');
const projectRoutes = require('./routes/project');
const { tenantsTable } = require('./utils/db/tenantsTable');

const app = express();
app.use(express.json());

// Ensure public.tenants table exists
(tenantsTable)();

app.use('/tenants', tenantRoutes);
app.use('/projects', projectRoutes);

const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
  console.log(`http://localhost:${PORT}`)
});


