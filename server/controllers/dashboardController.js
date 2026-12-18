
const Incident = require('../models/Incident');

exports.getDashboardStats = async (req, res) => {
    try {
        const activeFilter = {
            deletedAt: null
        };

        const [
            totalIncidents,
            openIncidents,
            inProgressIncidents,
            resolvedIncidents,
            closedIncidents,
            severityCounts
        ] = await Promise.all([
            Incident.countDocuments(activeFilter),

            Incident.countDocuments({
                ...activeFilter,
                status: 'Open'
            }),

            Incident.countDocuments({
                ...activeFilter,
                status: 'In Progress'
            }),

            Incident.countDocuments({
                ...activeFilter,
                status: 'Resolved'
            }),

            Incident.countDocuments({
                ...activeFilter,
                status: 'Closed'
            }),

            Incident.aggregate([
                { $match: activeFilter },
                {
                    $group: {
                        _id: '$severity',
                        count: { $sum: 1 }
                    }
                }
            ])
        ]);

        const severity = {
            Low: 0,
            Medium: 0,
            High: 0,
            Critical: 0
        };

        severityCounts.forEach((item) => {
            severity[item._id] = item.count;
        });

        return res.status(200).json({
            success: true,
            data: {
                totalIncidents,
                status: {
                    Open: openIncidents,
                    'In Progress': inProgressIncidents,
                    Resolved: resolvedIncidents,
                    Closed: closedIncidents
                },
                severity
            }
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);

        return res.status(500).json({
            success: false,
            message: 'Could not retrieve dashboard statistics'
        });
    }
};
