import React, { useState, useEffect } from 'react';
import { View, TextInput, FlatList, Text, StyleSheet, StatusBar, Image, TouchableOpacity, Linking } from 'react-native';
import { wp, hp } from '../helper/common';
import ScreenWrapper from '../components/ScreenWrapper';
import BackButton from '../components/BackButton';
import { useRouter } from 'expo-router';

const BloodBank = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [bloodBanks, setBloodBanks] = useState([]);

  // Fetch blood banks from backend
  useEffect(() => {
    const fetchBloodBanks = async () => {
      try {
        const response = await fetch(`http://192.168.105.52:5000/api/blood-banks?search=${searchQuery}`);
        const data = await response.json();
        setBloodBanks(data);
      } catch (error) {
        console.error('Error fetching blood banks:', error);
      }
    };

    fetchBloodBanks();
  }, [searchQuery]);

  const handleCall = (number) => {
    const phoneNumber = `tel:${number}`;
    Linking.openURL(phoneNumber).catch((err) => console.error('Error while opening caller:', err));
  };

  return (
    <ScreenWrapper>
      <StatusBar style="dark" />
      {/* Header with Back Button and Logo */}
      <View style={styles.header}>
        <BackButton router={router} />
        <Image resizeMode="contain" source={require('../assets/images/SafeNetText.png')} style={styles.logo} />
      </View>

      <View style={styles.container}>
        {/* Search Input */}
        <TextInput
          style={styles.input}
          placeholder="Search by name or district"
          value={searchQuery}
          onChangeText={(text) => setSearchQuery(text)}
        />

        {/* List of Blood Banks */}
        <FlatList
          data={bloodBanks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={styles.info}>
                <Text style={styles.district}>{item.district}</Text>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.number}>{item.number}</Text>
              </View>
              {/* Call Button */}
              <TouchableOpacity style={styles.callButton} onPress={() => handleCall(item.number)}>
                <Text style={styles.callButtonText}>Call</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginRight: 10,
    marginLeft: 5,
  },
  logo: {
    width: wp(25),
    height: hp(5),
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 20,
    backgroundColor: 'white',
  },
  item: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  info: {
    flexDirection: 'column',
    flex: 1,
  },
  district: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  number: {
    fontSize: 14,
    color: 'gray',
  },
  callButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    height: 45,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default BloodBank;