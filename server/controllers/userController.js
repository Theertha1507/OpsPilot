
const User = require('../models/User');

exports.getEngineerList = async (req, res) => {
  try {
    const engineers = await User.find({ role: 'engineer' })
      .select('name email department')
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      data: {
        engineers
      }
    });
  } catch (error) {
    console.error('Get engineers error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not retrieve engineers'
    });
  }
};
