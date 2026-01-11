import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet,Alert, ActivityIndicator, ScrollView, Image, Linking } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import BackButton from '../components/BackButton';
import { hp, wp } from '../helper/common';
import ScreenWrapper from '../components/ScreenWrapper';
import { StatusBar } from 'expo-status-bar';

const VehicleCall = () => {
  const [vehicleCalls, setVehicleCalls] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [vehicleCallIds, setVehicleCallIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState({ id: '', full_name: '', email: '' });
  const [acceptedCalls, setAcceptedCalls] = useState(new Set());
  const router = useRouter();

  useEffect(() => {
    const initializeData = async () => {
      await fetchUserData();
    };
    initializeData();
  }, []);

  const fetchUserData = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.log('No token found');
        setLoading(false);
        return;
      }

      const response = await axios.get('http://192.168.105.52:5000/api/home', {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUserData({
        id: response.data.id,
        full_name: response.data.full_name,
        email: response.data.email,
      });
      console.log('User ID from /api/home:', response.data.id);
      await Promise.all([
        fetchVehicleData(response.data.id),
        fetchAcceptedCalls(response.data.id),
        fetchVehicleCalls(response.data.id),
      ]);
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoading(false);
    }
  };

  const fetchVehicleData = async (userId) => {
    try {
      const response = await axios.get(`http://192.168.105.52:5000/api/vehicleId/${userId}`);
      setVehicles(response.data.vehicles || []);
      setVehicleCallIds(response.data.vehicleCallIds || []);
      console.log('User ID when fetching vehicle data:', userId);
      console.log('Vehicles:', response.data.vehicles || 'No vehicles found');
      console.log('Vehicle Call IDs:', response.data.vehicleCallIds || 'No call IDs found');
    } catch (error) {
      // Suppress error logging if the user is not a vehicle owner
      if (error.response?.data?.message === 'No vehicles found for this user') {
        console.log('User is not a vehicle owner, no vehicles to display.');
        setVehicles([]);
        setVehicleCallIds([]);
      } else {
        console.error('Error fetching vehicle data:', error.response?.data?.message || error.message);
        setVehicles([]);
        setVehicleCallIds([]);
      }
    }
  };

  const fetchVehicleCalls = async (userId) => {
    try {
      const response = await axios.get('http://192.168.105.52:5000/api/call-vehicle');
      const data = response.data || [];
      const filteredAndReversedCalls = data
        .filter((call) => call.remaining_vehicles > 0)
        .reverse();
      setVehicleCalls(filteredAndReversedCalls);
      console.log('User ID when fetching vehicle calls:', userId);
    } catch (error) {
      console.error('Error fetching vehicle calls:', error.response?.data?.message || error.message);
      setVehicleCalls([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAcceptedCalls = async (userId) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.get(`http://192.168.105.52:5000/api/call-vehicle/accepted-calls/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAcceptedCalls(new Set(response.data.map((call) => call.vehicle_call_id)));
      console.log('User ID when fetching accepted calls:', userId);
      console.log('Accepted Calls:', response.data.length > 0 ? response.data : 'No accepted calls found');
    } catch (error) {
      console.error('Error fetching accepted calls:', error.response?.data?.message || error.message);
      setAcceptedCalls(new Set());
    }
  };

  const handleAccept = async (call) => {
    if (!userData.id) {
      console.log('No user ID available for acceptance');
      return;
    }

    const matchingVehicle = vehicles.find((v) => v.vehicle_type === call.vehicle_type);
    if (!matchingVehicle) {
      Alert.alert('Error', 'No matching vehicle type found in your registered vehicles.');
      return;
    }

    console.log('User ID when accepting call:', userData.id);
    try {
      const token = await AsyncStorage.getItem('token');
      const acceptData = {
        vehicle_id: matchingVehicle.id,
        vehicle_type: matchingVehicle.vehicle_type,
        vehicle_call_id: call.id,
        user_id: userData.id,
      };
      console.log('Sending request to accept vehicle call:', acceptData);

      const response = await axios.post(
        'http://192.168.105.52:5000/api/call-vehicle/accept',
        acceptData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 201) {
        console.log(`Accepted Call Details:
          - User ID: ${userData.id}
          - User Name: ${userData.full_name}
          - User Email: ${userData.email}
          - Vehicle Call ID: ${call.id}
          - Vehicle ID: ${matchingVehicle.id}
          - Vehicle Type: ${matchingVehicle.vehicle_type}
        `);

        setAcceptedCalls((prev) => new Set(prev).add(call.id));
        setVehicleCalls((prevCalls) =>
          prevCalls
            .map((c) =>
              c.id === call.id && c.remaining_vehicles > 0
                ? { ...c, remaining_vehicles: c.remaining_vehicles - 1 }
                : c
            )
            .filter((c) => c.remaining_vehicles > 0)
            .reverse()
        );
        Alert.alert('Success', `Vehicle call for ${call.vehicle_type} at ${call.location} accepted!`);
      }
    } catch (error) {
      console.error('Error accepting vehicle call:', error.response?.data?.error || error.message);
      Alert.alert('Error', error.response?.data?.error || 'Failed to accept vehicle call.');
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
          ) : (
            <>
              {/* Display Vehicle Calls */}
              {vehicleCalls.length === 0 ? (
                <Text style={styles.noSlotsText}>No vehicle calls available.</Text>
              ) : (
                vehicleCalls.map((call) => {
                  const hasMatchingVehicle = vehicles.some((v) => v.vehicle_type === call.vehicle_type);
                  const isAccepted = acceptedCalls.has(call.id);

                  return (
                    <View key={call.id} style={styles.card}>
                      <Text style={styles.location}>{call.location}</Text>
                      <Text style={styles.district}>{call.district}</Text>
                      <Text style={styles.count}>Slots Available: {call.remaining_vehicles}</Text>
                      <Text style={styles.role}>Vehicle Type: {call.vehicle_type}</Text>
                      {call.map_link && (
                        <TouchableOpacity onPress={() => Linking.openURL(call.map_link)}>
                          <Text style={styles.mapLink}>View Location</Text>
                        </TouchableOpacity>
                      )}
                      <Text style={styles.contact}>Contact: {call.contact_number}</Text>
                      <TouchableOpacity
                        style={[
                          styles.acceptButton,
                          (call.remaining_vehicles === 0 || !hasMatchingVehicle || isAccepted) && styles.disabledButton,
                        ]}
                        onPress={() => handleAccept(call)}
                        disabled={call.remaining_vehicles === 0 || !hasMatchingVehicle || isAccepted}
                      >
                        <Text style={styles.acceptButtonText}>
                          {isAccepted
                            ? 'Accepted'
                            : call.remaining_vehicles === 0
                            ? 'No Slots'
                            : hasMatchingVehicle
                            ? 'Accept'
                            : 'Not Eligible'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </>
          )}
        </ScrollView>
      </View>
    </ScreenWrapper>
  );
};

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

export default VehicleCall;