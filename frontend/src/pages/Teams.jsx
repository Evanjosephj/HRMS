import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import TeamForm from '../components/TeamForm';
import './Page.css';

function Teams({ onLogout }) {
  const [teams, setTeams] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [assigningTeam, setAssigningTeam] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeams();
    fetchEmployees();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await api.get('/teams');
      setTeams(response.data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await api.get('/employees');
      setEmployees(response.data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      try {
        await api.delete(`/teams/${id}`);
        fetchTeams();
      } catch (error) {
        console.error('Error deleting team:', error);
      }
    }
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setShowForm(true);
  };

  const handleAssign = async (teamId) => {
    if (!selectedEmployee) {
      alert('Please select an employee');
      return;
    }
    try {
      await api.post(`/teams/${teamId}/assign`, { employeeId: selectedEmployee });
      fetchTeams();
      setAssigningTeam(null);
      setSelectedEmployee('');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to assign employee');
    }
  };

  const handleUnassign = async (teamId, employeeId) => {
    try {
      await api.post(`/teams/${teamId}/unassign`, { employeeId });
      fetchTeams();
    } catch (error) {
      console.error('Error unassigning employee:', error);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingTeam(null);
    fetchTeams();
  };

  return (
    <div className="page">
      <nav className="navbar">
        <h1>HRMS - Teams</h1>
        <div className="nav-links">
          <Link to="/dashboard">Home</Link>
          <Link to="/employees">Employees</Link>
          <Link to="/teams">Teams</Link>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="page-content">
        <div className="page-header">
          <h2>Teams</h2>
          <button onClick={() => setShowForm(true)} className="btn-primary">
            Add Team
          </button>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <div className="teams-grid">
            {teams.map((team) => (
              <div key={team.id} className="team-card">
                <h3>{team.name}</h3>
                <p>{team.description || 'No description'}</p>
                <div className="team-members">
                  <strong>Members ({team.Employees?.length || 0}):</strong>
                  <ul>
                    {team.Employees?.map((emp) => (
                      <li key={emp.id}>
                        {emp.first_name} {emp.last_name}
                        <button 
                          onClick={() => handleUnassign(team.id, emp.id)}
                          className="btn-small-delete"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                
                {assigningTeam === team.id ? (
                  <div className="assign-form">
                    <select 
                      value={selectedEmployee} 
                      onChange={(e) => setSelectedEmployee(e.target.value)}
                    >
                      <option value="">Select Employee</option>
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.first_name} {emp.last_name}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => handleAssign(team.id)} className="btn-primary">Assign</button>
                    <button onClick={() => setAssigningTeam(null)} className="btn-secondary">Cancel</button>
                  </div>
                ) : (
                  <button onClick={() => setAssigningTeam(team.id)} className="btn-secondary">
                    Assign Employee
                  </button>
                )}

                <div className="team-actions">
                  <button onClick={() => handleEdit(team)} className="btn-edit">Edit</button>
                  <button onClick={() => handleDelete(team.id)} className="btn-delete">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showForm && (
          <TeamForm 
            team={editingTeam} 
            onClose={handleFormClose} 
          />
        )}
      </div>
    </div>
  );
}

export default Teams;