import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './style.css';
import './style2.css';

const VolunteerCall = () => {
  const [popupVisible, setPopupVisible] = useState(false);
  const [formData, setFormData] = useState({
    location: '',
    district: '',
    count: '',
    role: '',
    map_link: '',
    contact_number: '',
  });
  const [volunteerCalls, setVolunteerCalls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [adminDistrict, setAdminDistrict] = useState(null);
  const navigate = useNavigate();

  const fetchAdminInfo = useCallback(async () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      navigate("/"); // Redirect to login if no token
      return;
    }

    try {
      const response = await axios.get("http://localhost:5000/api/headProfileRoute/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdminDistrict(response.data.district); // Set the admin district
      setFormData(prevData => ({ ...prevData, district: response.data.district })); // Set initial district value
      console.log("District:", response.data.district);
    } catch (err) {
      console.error("Failed to fetch admin info:", err);
    }
  }, [navigate]);

  const fetchVolunteerCalls = useCallback(async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/call-volunteer');
      // Filter volunteer calls based on district
      const filteredCalls = response.data.filter(
        (call) => call.district === adminDistrict
      );
      setVolunteerCalls(filteredCalls);
    } catch (err) {
      setError('Failed to fetch volunteer calls.');
    }
  }, [adminDistrict]);

  useEffect(() => {
    fetchAdminInfo();
  }, [fetchAdminInfo]);

  useEffect(() => {
    if (adminDistrict) {
      fetchVolunteerCalls();
    }
  }, [adminDistrict, fetchVolunteerCalls]);

  const openPopup = () => setPopupVisible(true);
  const closePopup = () => {
    setPopupVisible(false);
    setFormData({
      location: '',
      district: adminDistrict || '', // Keep admin district when closing
      count: '',
      role: '',
      map_link: '',
      contact_number: '',
    });
    setError('');
    setSuccessMessage('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMessage('');

    // Check if the entered district matches admin district
    if (formData.district !== adminDistrict) {
      setError("You cannot create a volunteer call for a district other than your own.");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:5000/api/call-volunteer', formData);
      setVolunteerCalls([...volunteerCalls, response.data]);
      setSuccessMessage('Volunteer call registered successfully!');
      setFormData({
        location: '',
        district: adminDistrict || '', // Keep admin district after submission
        count: '',
        role: '',
        map_link: '',
        contact_number: '',
      });
    } catch (err) {
      setError('Failed to register volunteer call. Please try again.');
    } finally {
      setLoading(false);
      closePopup();
    }
  };

  const handleAcceptedVolunteersClick = () => {
    navigate('/AcceptedVolunteers');
  };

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
        <h1 className="title">Call for Volunteers</h1>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button className="btn" onClick={openPopup}>New</button>
          <button className="btn" onClick={handleAcceptedVolunteersClick}>
            Accepted Volunteers
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {successMessage && <div className="success-message">{successMessage}</div>}

        <table className="table">
          <thead>
            <tr>
              <th>No</th>
              <th>Location</th>
              <th>District</th>
              <th>Count</th>
              <th>Role</th>
              <th>Map Link</th>
              <th>Contact No</th>
              <th>Remaining Volunteers</th>
            </tr>
          </thead>
          <tbody>
            {volunteerCalls.map((call, index) => (
              <tr key={call.id}>
                <td>{index + 1}</td>
                <td>{call.location}</td>
                <td>{call.district}</td>
                <td>{call.count}</td>
                <td>{call.role}</td>
                <td><a href={call.map_link} target="_blank" rel="noreferrer">Map</a></td>
                <td>{call.contact_number}</td>
                <td>{call.remaining_volunteers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {popupVisible && (
        <div className="body1" id="popupOverlay" style={{ display: 'flex' }}>
          <div className="box">
            <img src="./assets/icons/close.png" alt="Close" className="close" onClick={closePopup} />
            <form onSubmit={handleSubmit}>
              <div>
                <label htmlFor="location" className="lab">Location</label>
                <input type="text" name="location" className="inp" value={formData.location} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="district" className="lab">District</label>
                <input type="text" name="district" className="inp" value={formData.district} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="count" className="lab">Count</label>
                <input type="number" name="count" className="inp" value={formData.count} onChange={handleChange} />
              </div>
              <div>
  <label htmlFor="role" className="lab">Role</label>
  <select
    name="role"
    className="inp"
    value={formData.role}
    onChange={handleChange}
  >
    <option value="">Select a role</option>
    <option value="Medical Volunteer">Medical Volunteer</option>
    <option value="Logistics Volunteer">Logistics Volunteer</option>
    <option value="Search and Rescue">Search and Rescue</option>
  </select>
</div>
              <div>
                <label htmlFor="map_link" className="lab">Map Link</label>
                <input type="text" name="map_link" className="inp" value={formData.map_link} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="contact_number" className="lab">Contact Number</label>
                <input type="text" name="contact_number" className="inp" value={formData.contact_number} onChange={handleChange} minLength="10" required pattern="[0-9]{10,15}" />
              </div>
              <button type="submit" className="submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VolunteerCall;