
const ActivityLog = require('../models/ActivityLog');
const Incident = require('../models/Incident');

exports.getActivityLogs = async (req, res) => {
    try {
        const { incidentId, page = 1, limit = 20 } = req.query;

        const filter = {};

        if (incidentId) {
            if (!Incident.base.Types.ObjectId.isValid(incidentId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid incident ID'
                });
            }

            filter.incident = incidentId;
        } else {
            const activeIncidents = await Incident.find({
                deletedAt: null
            }).select('_id');

            filter.incident = {
                $in: activeIncidents.map((incident) => incident._id)
            };
        }

        const pageNumber = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));

        const [logs, total] = await Promise.all([
            ActivityLog.find(filter)
                .populate('user', 'name email role')
                .populate('incident', 'title severity status')
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize),

            ActivityLog.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            data: {
                logs,
                pagination: {
                    total,
                    page: pageNumber,
                    limit: pageSize,
                    totalPages: Math.ceil(total / pageSize)
                }
            }
        });
    } catch (error) {
        console.error('Activity logs error:', error);

        return res.status(500).json({
            success: false,
            message: 'Could not retrieve activity logs'
        });
    }
};
