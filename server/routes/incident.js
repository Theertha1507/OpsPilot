
const express = require('express');
const router = express.Router();

const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  addComment,
  changeStatus,
  softDelete,
  assignEngineer
} = require('../controllers/incidentController');

const authenticate = require('../middleware/auth');
const { authorize } = require('../middleware/auth');

router.use(authenticate);

router.post('/', createIncident);
router.get('/', getIncidents);
router.get('/:id', getIncidentById);
router.put('/:id', updateIncident);
router.post('/:id/comments', addComment);
router.patch('/:id/status', changeStatus);

router.delete('/:id', authorize('admin'), softDelete);
router.post('/:id/assign', authorize('admin'), assignEngineer);

module.exports = router;
