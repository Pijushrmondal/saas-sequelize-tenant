const express = require('express');
const router = express.Router();
const tenantResolver = require('../tenantResolver');

router.use(tenantResolver);

// Create a new project (tenant-scoped)
router.post('/', async (req, res) => {
    try {
        const { Project } = req.tenantDb.models;
        const project = await Project.create({ name: req.body.name, data: req.body.data || {} });
        res.json(project);
    } catch (err) {
        console.error('create project error', err);
        res.status(500).json({ error: 'Could not create project' });
    }
});

// List projects for the tenant
router.get('/', async (req, res) => {
    try {
        const { Project } = req.tenantDb.models;
        const projects = await Project.findAll();
        res.json(projects);
    } catch (err) {
        console.error('list projects error', err);
        res.status(500).json({ error: 'Could not fetch projects' });
    }
});

module.exports = router;

