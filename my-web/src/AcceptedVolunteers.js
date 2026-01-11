import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import './style.css';
import './style2.css';

const AcceptedVolunteers = () => {
  const navigate = useNavigate();
  const [acceptedVolunteers, setAcceptedVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminDistrict, setAdminDistrict] = useState(null);

  const fetchAdminInfo = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/');
      return;
    }

    try {
      const response = await axios.get('http://localhost:5000/api/headProfileRoute/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdminDistrict(response.data.district);
    } catch (err) {
      console.error('Failed to fetch admin info:', err);
      setError('Failed to load admin information');
    }
  }, [navigate]);

  const fetchAcceptedVolunteers = useCallback(async () => {
    if (!adminDistrict) return;

    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/accepted-volunteers', {
        headers: { Authorization: `Bearer ${localStorage.getItem('authToken')}` },
      });
      // Filter volunteers based on admin's district
      const filteredVolunteers = response.data.filter(
        (volunteer) => volunteer.district === adminDistrict
      );
      setAcceptedVolunteers(filteredVolunteers);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching accepted volunteers:', error);
      setError(error.response?.data?.message || 'Failed to fetch accepted volunteers');
      setLoading(false);
    }
  }, [adminDistrict]);

  useEffect(() => {
    fetchAdminInfo();
  }, [fetchAdminInfo]);

  useEffect(() => {
    fetchAcceptedVolunteers();
  }, [fetchAcceptedVolunteers]);

  return (
    <div>
      <div className="nav">
        <Link to="/home">
          <div className="back">
            <img src="assets/icons/back-button.png" alt="home" className="back-icon" />
          </div>
        </Link>
        <div>
          <img src="assets/images/SafeNet.png" alt="logo" className="logo" />
        </div>
      </div>

      <div className="main">
        <h1 className="title">Accepted Volunteers</h1>

        {loading ? (
          <p>Loading volunteers...</p>
        ) : error ? (
          <p className="error-message">{error}</p>
        ) : acceptedVolunteers.length === 0 ? (
          <p>No accepted volunteers in {adminDistrict} district.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>No</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Role</th>
                <th>Location</th>
                <th>District</th>
                <th>Call ID</th>
                <th>Volunteer ID</th>
              </tr>
            </thead>
            <tbody>
              {acceptedVolunteers.map((volunteer, index) => (
                <tr key={volunteer.id}>
                  <td>{index + 1}</td>
                  <td>{volunteer.full_name}</td>
                  <td>{volunteer.email}</td>
                  <td>{volunteer.phone_number}</td>
                  <td>{volunteer.role}</td>
                  <td>{volunteer.location}</td>
                  <td>{volunteer.district}</td>
                  <td>{volunteer.call_id}</td>
                  <td>{volunteer.volunteer_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AcceptedVolunteers;