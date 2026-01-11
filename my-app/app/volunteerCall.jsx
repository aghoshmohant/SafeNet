import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView, Image, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import BackButton from '../components/BackButton';
import { hp, wp } from '../helper/common';
import ScreenWrapper from '../components/ScreenWrapper';
import { StatusBar } from 'expo-status-bar';

const VolunteerCall = () => {
  const [volunteerCalls, setVolunteerCalls] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({ id: null, full_name: '', email: '' });
  const [acceptedCalls, setAcceptedCalls] = useState(new Set());
  const router = useRouter();

  useEffect(() => {
    fetchUserData();
    fetchVolunteerCalls();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      const response = await axios.get('http://192.168.105.52:5000/api/home', {
        headers: { Authorization: `Bearer ${token}` },
      });

      const userId = response.data.id;
      setUserData({ 
        full_name: response.data.full_name, 
        id: userId, 
        email: response.data.email 
      });

      fetchVolunteerData(userId); // Fetch volunteer data, but no error if not a volunteer
      fetchAcceptedCalls(userId);
    } catch (error) {
      console.error('Error fetching user data:', error);
      Alert.alert('Error', 'Could not fetch user data.');
      setLoading(false);
    }
  };

  const fetchVolunteerData = async (userId) => {
    try {
      const response = await axios.get(`http://192.168.105.52:5000/api/volunteerId/${userId}`);
      const volunteerData = Array.isArray(response.data) ? response.data : [];
      
      if (volunteerData.length > 0) {
        console.log('Volunteer ID and Role:');
        volunteerData.forEach((volunteer) => {
          console.log(`Volunteer ID: ${volunteer.id}, Role: ${volunteer.role}`);
        });
        setVolunteers(volunteerData);
      } else {
        console.log('User is not a volunteer or no volunteer data found.');
        setVolunteers([]); // Set empty array if no volunteer data
      }
    } catch (error) {
      // Silently handle the error if the user is not a volunteer
      console.log('No volunteer data available for this user:', error.response?.data || error.message);
      setVolunteers([]); // Set empty array instead of showing an error
    }
  };

  const fetchVolunteerCalls = async () => {
    try {
      const response = await fetch('http://192.168.105.52:5000/api/call-volunteer');
      const data = await response.json();
      if (response.ok) {
        const filteredAndReversedCalls = data
          .filter((call) => call.remaining_volunteers > 0)
          .reverse();
        setVolunteerCalls(filteredAndReversedCalls);
      } else {
        Alert.alert('Error', data.message || 'Failed to load volunteer calls');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Could not fetch volunteer calls.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAcceptedCalls = async (userId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`http://192.168.105.52:5000/api/call-volunteer/accepted-calls/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAcceptedCalls(new Set(response.data.map((call) => call.call_id)));
    } catch (error) {
      console.error('Error fetching accepted calls:', error);
    }
  };

  const handleAccept = async (call) => {
    if (!userData.id || volunteers.length === 0) {
      Alert.alert('Error', 'You are not registered as a volunteer or no matching role found.');
      return;
    }

    const matchingVolunteer = volunteers.find((volunteer) => volunteer.role === call.role);

    if (!matchingVolunteer) {
      Alert.alert('Error', 'No matching role found to accept this call.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      const requestData = {
        callId: call.id,
        volunteerId: matchingVolunteer.id,
        role: matchingVolunteer.role,
        userId: userData.id,
      };
      console.log('Sending request to accept volunteer call:', requestData);

      const response = await axios.post(
        'http://192.168.105.52:5000/api/call-volunteer/accept',
        requestData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.status === 201) {
        console.log(`Accepted Call Details:
          - User ID: ${userData.id}
          - User Name: ${userData.full_name}
          - User Email: ${userData.email}
          - Call ID: ${call.id}
          - Volunteer ID: ${matchingVolunteer.id}
          - Role: ${matchingVolunteer.role}
        `);

        setAcceptedCalls((prev) => new Set(prev).add(call.id));

        setVolunteerCalls((prevCalls) =>
          prevCalls
            .map((c) =>
              c.id === call.id && c.remaining_volunteers > 0
                ? { ...c, remaining_volunteers: c.remaining_volunteers - 1 }
                : c
            )
            .filter((c) => c.remaining_volunteers > 0)
            .reverse()
        );

        Alert.alert('Success', 'Volunteer call accepted successfully!');
      }
    } catch (error) {
      console.error('Error accepting volunteer call:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.error || 'Failed to accept volunteer call.');
    }
  };

  return (
    <ScreenWrapper>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.header}>
          <BackButton router={router} />
          <Image resizeMode="contain" source={require('../assets/images/SafeNetText.png')} style={styles.logo} />
        </View>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {loading ? (
            <ActivityIndicator size="large" color="#4CAF50" />
          ) : volunteerCalls.length === 0 ? (
            <Text style={styles.noSlotsText}>No volunteer calls available.</Text>
          ) : (
            volunteerCalls.map((call) => {
              const hasMatchingRole = volunteers.some((volunteer) => volunteer.role === call.role);
              const isAccepted = acceptedCalls.has(call.id);

              return (
                <View key={call.id} style={styles.card}>
                  <Text style={styles.location}>{call.location}</Text>
                  <Text style={styles.district}>{call.district}</Text>
                  <Text style={styles.count}>Slots Available: {call.remaining_volunteers}</Text>
                  <Text style={styles.role}>Role: {call.role}</Text>
                  {call.map_link && (
                    <TouchableOpacity onPress={() => Linking.openURL(call.map_link)}>
                      <Text style={styles.mapLink}>View Location</Text>
                    </TouchableOpacity>
                  )}
                  <Text style={styles.contact}>Contact: {call.contact_number}</Text>
                  <TouchableOpacity
                    style={[
                      styles.acceptButton,
                      (call.remaining_volunteers === 0 || !hasMatchingRole || isAccepted) && styles.disabledButton,
                    ]}
                    onPress={() => handleAccept(call)}
                    disabled={call.remaining_volunteers === 0 || !hasMatchingRole || isAccepted}
                  >
                    <Text style={styles.acceptButtonText}>
                      {isAccepted
                        ? 'Accepted'
                        : call.remaining_volunteers === 0
                        ? 'No Slots'
                        : hasMatchingRole
                        ? 'Accept'
                        : 'Not Eligible'}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: wp(100),
    paddingHorizontal: 16,
    paddingTop: hp(2),
    paddingBottom: hp(2),
  },
  logo: {
    width: wp(25),
    height: hp(5),
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  location: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  district: {
    fontSize: 16,
    color: '#555',
  },
  count: {
    fontSize: 16,
    color: '#333',
  },
  mapLink: {
    fontSize: 16,
    color: '#1E90FF',
    textDecorationLine: 'underline',
  },
  role: {
    fontSize: 16,
    color: '#333',
  },
  contact: {
    fontSize: 16,
    color: '#333',
    marginTop: 2,
  },
  acceptButton: {
    marginTop: 16,
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  noSlotsText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
    color: '#555',
  },
});

export default VolunteerCall;