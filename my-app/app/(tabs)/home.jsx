import { Image, Pressable, StatusBar, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import React, { useEffect, useState } from 'react';
import ScreenWrapper from '../../components/ScreenWrapper';
import { hp, wp } from '../../helper/common';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const Home = () => {
  const router = useRouter();
  const [userData, setUserData] = useState({ full_name: '', id: '', email: '' });
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;

        const response = await axios.get('http://192.168.105.52:5000/api/home', {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUserData({
          full_name: response.data.full_name,
          id: response.data.id,
          email: response.data.email,
        });
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    const fetchWeatherData = async () => {
      try {
        const apiKey = '783ac80d4ed74c81bb6193216252901'; // Replace with your actual API key
        const response = await axios.get(
          `http://api.weatherapi.com/v1/current.json?key=${apiKey}&q=Kozhikode&aqi=no`
        );

        setWeather({
          temp: response.data.current.temp_c,
          condition: response.data.current.condition.text,
          icon: response.data.current.condition.icon,
          wind_kph: response.data.current.wind_kph,
          humidity: response.data.current.humidity,
          pressure: response.data.current.pressure_mb,
        });
      } catch (error) {
        console.error('Error fetching weather data:', error);
      } finally {
        setLoadingWeather(false);
      }
    };

    const updateDate = () => {
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];

      const date = new Date();
      const day = daysOfWeek[date.getDay()];
      const month = months[date.getMonth()];
      const formattedDate = `${day}, ${date.getDate()} ${month} ${date.getFullYear()}`;

      setCurrentDate(formattedDate);
    };

    fetchUserData();
    fetchWeatherData();
    updateDate();
  }, []);

  return (
    <ScreenWrapper>
      <StatusBar style="dark" />
      <View style={styles.container}>
        <View style={styles.header}>
          {loadingWeather ? (
            <ActivityIndicator size="small" color="#333" />
          ) : weather ? (
            <View style={styles.weatherInfo}>
              <View style={styles.locationDate}>
                <Text style={styles.locationText}>Kozhikode</Text>
                <Text style={styles.dateText}>{currentDate}</Text>
              </View>
              <View style={styles.tempCondition}>
                <Text style={styles.tempText}>{`${weather.temp}°C`}</Text>
                <Text style={styles.conditionText}>{weather.condition}</Text>
              </View>
              <Image source={{ uri: `https:${weather.icon}` }} style={styles.weatherIcon} />
            </View>
          ) : (
            <Text style={styles.weatherText}>Weather data unavailable</Text>
          )}
          {weather && (
            <View style={styles.detailsRow}>
              <View style={styles.detailBox}>
                <Icon name="weather-windy" size={24} color="#2E7D32" />
                <Text style={styles.detailText}>{`${weather.wind_kph} km/h`}</Text>
              </View>
              <View style={styles.detailBox}>
                <Icon name="water-percent" size={24} color="#2E7D32" />
                <Text style={styles.detailText}>{`${weather.humidity}% Humidity`}</Text>
              </View>
              <View style={styles.detailBox}>
                <Icon name="gauge" size={24} color="#2E7D32" />
                <Text style={styles.detailText}>{`${weather.pressure} mbar`}</Text>
              </View>
            </View>
          )}
        </View>
        <View style={styles.home}>
          {menuItems.map(({ label, route, iconName, iconColor }) => (
            <Pressable
              key={route}
              onPress={() => router.push(route)}
              style={({ pressed }) => [styles.iconContainer, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.icon, { backgroundColor: iconColor }]}>
                <Icon name={iconName} size={40} color="#FFF" />
              </View>
              <Text style={styles.iconText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScreenWrapper>
  );
};

const menuItems = [
  { label: 'Emergency Contacts', route: 'contacts', iconName: 'phone', iconColor: '#ff6b6b' },
  { label: 'Disaster', route: 'disasterTab', iconName: 'alert-circle', iconColor: '#ffbe76' },
  { label: 'Essential Supplies', route: 'requirements', iconName: 'cart', iconColor: '#ffcc29' },
  { label: 'Blood Bank', route: 'bloodTab', iconName: 'water', iconColor: '#eb4d4b' },
  { label: 'Volunteer', route: 'volunteerTab', iconName: 'account-group', iconColor: '#7ed6df' },
  { label: 'Vehicle', route: 'vehicleTab', iconName: 'truck', iconColor: '#22a6b3' },
  { label: 'Shelter', route: 'shelter', iconName: 'home-circle', iconColor: '#6ab04c' },
  { label: 'First Aid', route: 'safeguide', iconName: 'medical-bag', iconColor: '#686de0' },
  { label: 'Do, Don’t', route: 'doDont', iconName: 'alert-octagon', iconColor: '#be2edd' },
];

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f4f8',
  },
  logo: {
    width: wp(25),
    height: hp(5),
    marginBottom: 20,
    alignSelf: 'center',
  },
  header: {
    width: wp(95),
    height: 180,
    backgroundColor: '#4CAF50', // Theme color
    alignSelf: 'center',
    borderRadius: 20,
    padding: 15,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    elevation: 8,
    marginBottom:25
  },
  weatherInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationDate: {
    flexDirection: 'column',
  },
  locationText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dateText: {
    fontSize: 14,
    color: '#F1F8E9',
  },
  tempCondition: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  tempText: {
    fontSize: 50,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 60,
  },
  conditionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  weatherIcon: {
    width: 70,
    height: 70,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingHorizontal: 5,
  },
  detailBox: {
    alignItems: 'center',
    width: '30%',
  },
  detailText: {
    fontSize: 12,
    color: '#E8F5E9',
    marginTop: 5,
  },
  detailIcon: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  home: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 20,
  },
  iconContainer: {
    width: '30%',
    height: 140,
    marginVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    elevation: 6,
  },
  icon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ddd',
    borderWidth: 2,
    borderColor: '#FFF',
    overflow: 'hidden',
  },
  iconText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#333',
  },
});

