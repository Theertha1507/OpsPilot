
const Incident = require('../models/Incident');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const mongoose = require('mongoose');

const validTransitions = {
  Open: ['In Progress', 'Closed'],
  'In Progress': ['Resolved', 'Closed'],
  Resolved: [],
  Closed: []
};

const logActivity = async (incident, user, action, details) => {
  await ActivityLog.create({
    incident,
    user,
    action,
    details
  });
};

const findActiveIncident = async (id) => {
  if (!mongoose.isValidObjectId(id)) return null;

  return Incident.findOne({
    _id: id,
    deletedAt: null
  });
};

exports.createIncident = async (req, res) => {
  try {
    const { title, description, severity } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Incident title is required'
      });
    }

    const incident = await Incident.create({
      title: title.trim(),
      description,
      severity: severity || 'Low',
      reporter: req.user.id
    });

    await logActivity(
      incident._id,
      req.user.id,
      'Created',
      'Incident created'
    );

    return res.status(201).json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Create incident error:', error);
    return res.status(500).json({
      success: false,
      message: 'Incident creation failed'
    });
  }
};

exports.getIncidents = async (req, res) => {
  try {
    const { severity, status, assignedTo, page = 1, limit = 10 } = req.query;

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

    const filter = { deletedAt: null };

    if (severity) filter.severity = severity;
    if (status) filter.status = status;
    if (assignedTo && mongoose.isValidObjectId(assignedTo)) {
      filter.assignedTo = assignedTo;
    }

    const [incidents, total] = await Promise.all([
      Incident.find(filter)
        .populate('reporter', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
      Incident.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      data: incidents,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    console.error('Get incidents error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve incidents'
    });
  }
};

exports.getIncidentById = async (req, res) => {
  try {
    const incident = await findActiveIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    const isReporter = incident.reporter.toString() === req.user.id;
    const isAssigned = incident.assignedTo?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!(isReporter || isAssigned || isAdmin)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this incident'
      });
    }

    await incident.populate([
      { path: 'reporter', select: 'name email' },
      { path: 'assignedTo', select: 'name email' },
      { path: 'embeddedComments.user', select: 'name email' }
    ]);

    return res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Get incident error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not retrieve incident'
    });
  }
};

exports.updateIncident = async (req, res) => {
  try {
    const incident = await findActiveIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    const isReporter = incident.reporter.toString() === req.user.id;
    const isAssigned = incident.assignedTo?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!(isReporter || isAssigned || isAdmin)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this incident'
      });
    }

    if ('status' in req.body || 'reporter' in req.body ||
      'assignedTo' in req.body || 'deletedAt' in req.body) {
      return res.status(400).json({
        success: false,
        message: 'These fields cannot be changed through this endpoint'
      });
    }

    const { title, description, severity } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Title cannot be empty'
        });
      }
      incident.title = title.trim();
    }

    if (description !== undefined) incident.description = description;
    if (severity !== undefined) incident.severity = severity;

    await incident.save();

    await logActivity(
      incident._id,
      req.user.id,
      'Updated',
      'Incident details updated'
    );

    return res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Update incident error:', error);
    return res.status(500).json({
      success: false,
      message: 'Incident update failed'
    });
  }
};

exports.addComment = async (req, res) => {
  try {
    const incident = await findActiveIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot be empty'
      });
    }

    incident.embeddedComments.push({
      user: req.user.id,
      text: text.trim()
    });

    await incident.save();

    await logActivity(
      incident._id,
      req.user.id,
      'CommentAdded',
      'A comment was added'
    );

    return res.status(201).json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Add comment error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not add comment'
    });
  }
};

exports.changeStatus = async (req, res) => {
  try {
    const incident = await findActiveIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    const isAssigned = incident.assignedTo?.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!(isAssigned || isAdmin)) {
      return res.status(403).json({
        success: false,
        message: 'Only the assigned engineer or an admin can change status'
      });
    }

    const { status } = req.body;
    const allowed = validTransitions[incident.status] || [];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status transition'
      });
    }

    const previousStatus = incident.status;
    incident.status = status;

    await incident.save();

    await logActivity(
      incident._id,
      req.user.id,
      status === 'Closed' ? 'Closed' : 'StatusChanged',
      `Status changed from ${previousStatus} to ${status}`
    );

    return res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Change status error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not change incident status'
    });
  }
};

exports.softDelete = async (req, res) => {
  try {
    const incident = await findActiveIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    incident.deletedAt = new Date();
    await incident.save();

    await logActivity(
      incident._id,
      req.user.id,
      'Deleted',
      'Incident soft-deleted'
    );

    return res.status(200).json({
      success: true,
      message: 'Incident deleted successfully'
    });
  } catch (error) {
    console.error('Soft delete error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not delete incident'
    });
  }
};

exports.assignEngineer = async (req, res) => {
  try {
    const incident = await findActiveIncident(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    const { engineerId } = req.body;

    if (!mongoose.isValidObjectId(engineerId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid engineer ID'
      });
    }

    const engineer = await User.findOne({
      _id: engineerId,
      role: 'engineer'
    });

    if (!engineer) {
      return res.status(400).json({
        success: false,
        message: 'Selected user is not a valid engineer'
      });
    }

    incident.assignedTo = engineer._id;
    await incident.save();

    await logActivity(
      incident._id,
      req.user.id,
      'Assigned',
      `Incident assigned to ${engineer.name}`
    );

    return res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Assign engineer error:', error);
    return res.status(500).json({
      success: false,
      message: 'Could not assign engineer'
    });
  }
};
