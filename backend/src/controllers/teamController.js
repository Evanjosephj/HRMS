const Team = require('../models/team');
const Employee = require('../models/employee');
const EmployeeTeam = require('../models/employeeTeam');
const Log = require('../models/log');

// Get all teams
exports.getAllTeams = async (req, res) => {
  try {
    const teams = await Team.findAll({
      where: { organisation_id: req.user.orgId },
      include: [{ model: Employee }]
    });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single team
exports.getTeam = async (req, res) => {
  try {
    const team = await Team.findOne({
      where: { 
        id: req.params.id,
        organisation_id: req.user.orgId 
      },
      include: [{ model: Employee }]
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create team
exports.createTeam = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const team = await Team.create({
      organisation_id: req.user.orgId,
      name,
      description
    });

    // Log action
    await Log.create({
      organisation_id: req.user.orgId,
      user_id: req.user.userId,
      action: 'team_created',
      meta: { teamId: team.id, name }
    });

    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update team
exports.updateTeam = async (req, res) => {
  try {
    const { name, description } = req.body;

    const team = await Team.findOne({
      where: { 
        id: req.params.id,
        organisation_id: req.user.orgId 
      }
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    await team.update({ name, description });

    // Log action
    await Log.create({
      organisation_id: req.user.orgId,
      user_id: req.user.userId,
      action: 'team_updated',
      meta: { teamId: team.id, name }
    });

    res.json(team);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete team
exports.deleteTeam = async (req, res) => {
  try {
    const team = await Team.findOne({
      where: { 
        id: req.params.id,
        organisation_id: req.user.orgId 
      }
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    await team.destroy();

    // Log action
    await Log.create({
      organisation_id: req.user.orgId,
      user_id: req.user.userId,
      action: 'team_deleted',
      meta: { teamId: req.params.id }
    });

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Assign employee to team
exports.assignEmployee = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { employeeId } = req.body;

    // Check if team belongs to organisation
    const team = await Team.findOne({
      where: { id: teamId, organisation_id: req.user.orgId }
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if employee belongs to organisation
    const employee = await Employee.findOne({
      where: { id: employeeId, organisation_id: req.user.orgId }
    });

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check if already assigned
    const existing = await EmployeeTeam.findOne({
      where: { employee_id: employeeId, team_id: teamId }
    });

    if (existing) {
      return res.status(400).json({ message: 'Employee already assigned to this team' });
    }

    // Create assignment
    await EmployeeTeam.create({
      employee_id: employeeId,
      team_id: teamId
    });

    // Log action
    await Log.create({
      organisation_id: req.user.orgId,
      user_id: req.user.userId,
      action: 'employee_assigned_to_team',
      meta: { employeeId, teamId }
    });

    res.status(201).json({ message: 'Employee assigned to team successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Unassign employee from team
exports.unassignEmployee = async (req, res) => {
  try {
    const { teamId } = req.params;
    const { employeeId } = req.body;

    const assignment = await EmployeeTeam.findOne({
      where: { employee_id: employeeId, team_id: teamId }
    });

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    await assignment.destroy();

    // Log action
    await Log.create({
      organisation_id: req.user.orgId,
      user_id: req.user.userId,
      action: 'employee_unassigned_from_team',
      meta: { employeeId, teamId }
    });

    res.json({ message: 'Employee unassigned from team successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};