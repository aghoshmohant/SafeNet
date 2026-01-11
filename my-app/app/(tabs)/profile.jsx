import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Switch, Alert 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import ScreenWrapper from '../../components/ScreenWrapper';
import { StatusBar } from 'expo-status-bar';
import BackButton from '../../components/BackButton';
import { hp, wp } from '../../helper/common';
import Icon from 'react-native-vector-icons/FontAwesome';
import axios from 'axios';
import RNDateTimePicker from '@react-native-community/datetimepicker';

const InfoItem = ({ label, value, isEditing, onChangeText, keyboardType }) => (
  <View style={styles.infoItem}>
    <Text style={styles.infoLabel}>{label}:</Text>
    {isEditing ? (
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
      />
    ) : (
      <Text style={styles.infoText}>{value || 'N/A'}</Text>
    )}
  </View>
);

const Profile = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [userData, setUserData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    district: '',
    dob: '',
    bloodGroup: '',
    donateBlood: false,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const logout = async () => {
    await AsyncStorage.removeItem('token');
    router.replace('/welcome');
  };

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Unauthorized access. Please log in again.');
        return;
      }

      const response = await axios.get('http://192.168.105.52:5000/api/auth/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUserData({
        fullName: response.data.full_name || '',
        email: response.data.email || '',
        phoneNumber: response.data.phone_number || '',
        district: response.data.district || '',
        dob: response.data.dob || '',
        bloodGroup: response.data.blood_group || '',
        donateBlood: response.data.donate_blood || false,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      Alert.alert('Error', 'Failed to fetch profile data');
    } finally {
      setIsLoading(false);
    }
  };

  const saveProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'Unauthorized access.');
        return;
      }

      await axios.put(
        'http://192.168.105.52:5000/api/auth/profile',
        {
          full_name: userData.fullName,
          phone_number: userData.phoneNumber,
          district: userData.district,
          dob: userData.dob,
          blood_group: userData.bloodGroup,
          donate_blood: userData.donateBlood,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  return (
    <ScreenWrapper>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollView}>
        <View style={styles.container}>
          <View style={styles.header}>
            <BackButton router={router} />
            <Text style={styles.title}>Profile</Text>
          </View>

          <View style={styles.profileIconContainer}>
            <TouchableOpacity onPress={() => Alert.alert('Feature Coming Soon', 'Change profile picture option will be available soon!')}>
              <Icon name="user-circle" size={wp(30)} color="#4CAF50" />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <Text style={styles.loadingText}>Loading profile...</Text>
          ) : (
            <View style={styles.infoContainer}>
              <InfoItem 
                label="Full Name" 
                value={userData.fullName} 
                isEditing={isEditing} 
                onChangeText={(value) => setUserData({ ...userData, fullName: value })} 
              />
              <InfoItem 
                label="Email" 
                value={userData.email} 
                isEditing={false} 
              />
              <InfoItem 
                label="Phone Number" 
                value={userData.phoneNumber} 
                isEditing={isEditing} 
                keyboardType="phone-pad" 
                onChangeText={(value) => setUserData({ ...userData, phoneNumber: value })} 
              />
              <InfoItem 
                label="District" 
                value={userData.district} 
                isEditing={isEditing} 
                onChangeText={(value) => setUserData({ ...userData, district: value })} 
              />
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Date of Birth:</Text>
                {isEditing ? (
                  <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                    <Text style={styles.dateText}>
                      {userData.dob ? new Date(userData.dob).toLocaleDateString() : 'Select Date'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.infoText}>
                    {userData.dob ? new Date(userData.dob).toLocaleDateString() : 'N/A'}
                  </Text>
                )}
                {showDatePicker && (
                  <RNDateTimePicker
                    value={userData.dob ? new Date(userData.dob) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) {
                        setUserData({ ...userData, dob: selectedDate.toISOString() });
                      }
                    }}
                  />
                )}
              </View>
              <InfoItem 
                label="Blood Group" 
                value={userData.bloodGroup} 
                isEditing={isEditing} 
                onChangeText={(value) => setUserData({ ...userData, bloodGroup: value })} 
              />
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Ready to Donate Blood:</Text>
                {isEditing ? (
                  <Switch 
                    value={userData.donateBlood} 
                    onValueChange={(value) => setUserData({ ...userData, donateBlood: value })} 
                  />
                ) : (
                  <Text style={styles.infoText}>
                    {userData.donateBlood ? 'Yes' : 'No'}
                  </Text>
                )}
              </View>
            </View>
          )}
          <TouchableOpacity style={styles.editButton} onPress={() => isEditing ? saveProfile() : setIsEditing(true)}>
            <Text style={styles.editButtonText}>{isEditing ? 'Save' : 'Edit Profile'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
        
      </ScrollView>
    </ScreenWrapper>
  );
};

export default Profile;

const styles = StyleSheet.create({
  scrollView: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: hp(3),
    fontWeight: 'bold',
    paddingLeft: 10,
  },
  profileIconContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  editButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 10,
    marginTop:20,
  },
  editButtonText: {
    color: '#fff',
    fontSize: hp(2.2),
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
  },
  infoItem: {
    marginBottom: 15,
  },
  infoLabel: {
    fontSize: hp(2.2),
    fontWeight: 'bold',
  },
  infoText: {
    fontSize: hp(2),
  },
  input: {
    fontSize: hp(2),
    borderBottomWidth: 1,
    padding: 5,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: hp(2.2),
  },
  dateText: {
    fontSize: hp(2),
    color: '#007AFF',
    paddingVertical: 5,
  },
  logoutButton: {
    backgroundColor: '#D9534F',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: hp(2.2),
    fontWeight: 'bold',
  },
});
