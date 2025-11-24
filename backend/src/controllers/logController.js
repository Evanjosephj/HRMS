const Log = require('../models/log');

exports.getAllLogs = async (req, res) => {
  try {
    const logs = await Log.findAll({
      where: { organisation_id: req.user.orgId },
      order: [['timestamp', 'DESC']],
      limit: 100
    });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};