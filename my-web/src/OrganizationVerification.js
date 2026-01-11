import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './style.css';

const OrganizationVerification = () => {
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminDistrict, setAdminDistrict] = useState(null);
  const navigate = useNavigate();

  const fetchAdminInfo = useCallback(async () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      navigate("/");
      return;
    }

    try {
      const response = await axios.get("http://localhost:5000/api/headProfileRoute/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdminDistrict(response.data.district);
      console.log("District:", response.data.district);
    } catch (err) {
      console.error("Failed to fetch admin info:", err);
    }
  }, [navigate]);

  const fetchOrganizations = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/organization?verified=false');
      const filteredOrgs = response.data.filter(org => org.district === adminDistrict);
      setOrganizations(filteredOrgs.reverse());
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to fetch organizations.');
    } finally {
      setLoading(false);
    }
  }, [adminDistrict]);

  useEffect(() => {
    fetchAdminInfo();
  }, [fetchAdminInfo]);

  useEffect(() => {
    if (adminDistrict) {
      fetchOrganizations();
    }
  }, [adminDistrict, fetchOrganizations]);

  const handleApprove = async (id) => {
    if (window.confirm('Are you sure you want to approve this organization?')) {
      try {
        await axios.put(`http://localhost:5000/api/organization/approve/${id}`);
        setOrganizations((prevOrgs) => prevOrgs.filter((org) => org.id !== id));
        alert('Organization approved successfully.');
      } catch (error) {
        alert('Failed to approve organization.');
      }
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Are you sure you want to reject this organization?')) {
      try {
        await axios.delete(`http://localhost:5000/api/organization/reject/${id}`);
        setOrganizations((prevOrgs) => prevOrgs.filter((org) => org.id !== id));
        alert('Organization rejected successfully.');
      } catch (error) {
        alert('Failed to reject organization.');
      }
    }
  };

  return (
    <div>
      <div className="nav">
        <Link to="/home">
          <div className="back">
            <img src="assets/icons/back-button.png" alt="Back to Home" className="back-icon" />
          </div>
        </Link>
        <div>
          <img src="assets/images/SafeNet.png" alt="logo" className="logo" />
        </div>
      </div>

      <div className="main">
        <h1 className="title">Rescue Club List</h1>
        {loading ? (
          <p>Loading...</p>
        ) : error ? (
          <p>{error}</p>
        ) : organizations.length === 0 ? (
          <p>No unverified organizations found in your district.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>No</th>
                <th>Organization Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>District</th>
                <th>Social Media Link</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {organizations.map((org, index) => (
                <tr key={org.id}>
                  <td>{index + 1}</td>
                  <td>{org.org_name}</td>
                  <td>{org.email}</td>
                  <td>{org.phone_number}</td>
                  <td>{org.district}</td>
                  <td>
                    {org.social_media_link ? (
                      <a href={org.social_media_link} target="_blank" rel="noopener noreferrer">{org.social_media_link}</a>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>
                    <button onClick={() => handleApprove(org.id)} className="approve-btn">Approve</button>
                    <button onClick={() => handleReject(org.id)} className="reject-btn">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default OrganizationVerification;
