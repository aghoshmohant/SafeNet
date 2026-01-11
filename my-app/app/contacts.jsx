import React, { useState, useEffect } from 'react';
import { View, TextInput, FlatList, Text, StyleSheet, TouchableOpacity, Image, StatusBar } from 'react-native';
import { Linking } from 'react-native';
import axios from 'axios'; // Import axios
import { wp, hp } from '../helper/common';
import BackButton from '../components/BackButton';
import ScreenWrapper from '../components/ScreenWrapper';
import { useRouter } from 'expo-router';

const Contacts = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState([]);

  // Fetch contacts from backend using axios
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const response = await axios.get(`http://192.168.105.52:5000/api/contacts`, {
          params: { search: searchQuery }, // Pass search query as params
        });
        setContacts(response.data); // Access data using response.data
      } catch (error) {
        console.error('Error fetching contacts:', error);
      }
    };

    fetchContacts();
  }, [searchQuery]);

  const handleCall = (number) => {
    const phoneNumber = `tel:${number}`;
    Linking.openURL(phoneNumber).catch((err) =>
      console.error('Error while opening caller:', err)
    );
  };

  return (
    <ScreenWrapper>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.header}>
          <BackButton router={router} />
          <Image
            resizeMode="contain"
            source={require('../assets/images/SafeNetText.png')}
            style={styles.logo}
          />
        </View>
        <View style={styles.body}>
          <TextInput
            style={styles.input}
            placeholder="Search by name..."
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
          />

          {/* FlatList for displaying contacts */}
          <FlatList
            data={contacts}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <View style={styles.contactInfo}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.number}>{item.number}</Text>
                </View>
                {/* Call Button */}
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCall(item.number)}
                >
                  <Text style={styles.callButtonText}>Call</Text>
                </TouchableOpacity>
              </View>
            )}
            contentContainerStyle={styles.flatListContent} // Add padding or margin if needed
          />
        </View>
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9F9F9',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: wp(100),
    alignItems: 'center',
    marginBottom: hp(3),
  },
  logo: {
    width: wp(25),
    height: hp(5),
  },
  body: {
    flex: 1, // Ensure the body takes up the remaining space
    padding: wp(4),
  },
  input: {
    height: 45,
    borderColor: '#A2A2A2',
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: wp(4),
    marginBottom: hp(2),
    backgroundColor: '#FFFFFF',
    fontSize: 16,
    color: '#333',
  },
  item: {
    backgroundColor: '#FFFFFF',
    padding: wp(5),
    borderRadius: 12,
    marginBottom: hp(2),
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  contactInfo: { flex: 1, justifyContent: 'center' },
  name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  number: { fontSize: 16, color: '#555' },
  callButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: wp(4),
    height: 45,
    width: 100,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  flatListContent: {
    paddingBottom: hp(4), // Add padding at the bottom if needed
  },
});

export default Contacts;