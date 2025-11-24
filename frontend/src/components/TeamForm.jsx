import React, { useState, useEffect } from 'react';
import api from '../services/api';
import './Form.css';

function TeamForm({ team, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    if (team) {
      setFormData(team);
    }
  }, [team]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (team) {
        await api.put(`/teams/${team.id}`, formData);
      } else {
        await api.post('/teams', formData);
      }
      onClose();
    } catch (error) {
      alert('Error saving team: ' + error.response?.data?.message);
    }
  };

  return (
    <div className="modal">
      <div className="modal-content">
        <h3>{team ? 'Edit Team' : 'Add Team'}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Team Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />
          <div className="form-actions">
            <button type="submit" className="btn-primary">Save</button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TeamForm;