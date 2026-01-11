import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useEffect, useRef } from 'react';
import ScreenWrapper from '../components/ScreenWrapper';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import BackButton from '../components/BackButton';
import { hp, wp } from '../helper/common';
import Input from '../components/Input';
import SignIn from '../components/SignIn';
import axios from '../config/axiosConfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Login = () => {
  const router = useRouter();
  const emailRef = useRef('');
  const passwordRef = useRef('');

  // Check if token exists on mount
  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        router.replace('/home'); // Navigate to home if token exists
      }
    };
    checkToken();
  }, []);

  const onSubmit = async () => {
    if (!emailRef.current.trim() || !passwordRef.current.trim()) {
      Alert.alert('Login', 'Please fill all the fields!');
      return;
    }

    try {
      const response = await axios.post('/auth/login', {
        email: emailRef.current,
        password: passwordRef.current,
      });

      if (response.status === 200) {
        await AsyncStorage.setItem('token', response.data.token); // Save JWT token
        Alert.alert('Login', 'Login successful');
        router.replace('/home'); // Navigate to home page
      } else {
        Alert.alert('Login Error', response.data.error || 'Invalid credentials');
      }
    } catch (error) {
      Alert.alert('Error', error.response?.data?.error || 'Unable to login');
    }
  };

  return (
    <ScreenWrapper>
      <StatusBar style='dark' />
      <View style={styles.container}>
        <View style={styles.header}>
          <BackButton router={router} />
          <Image resizeMode='contain' source={require('../assets/images/SafeNetText.png')} style={styles.logo} />
        </View>

        <View>
          <Text style={styles.welcomeText}>Hi, Welcome👋</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inp}>
            <Text style={styles.text}>Email</Text>
            <Input placeholder='Email Address' onChangeText={value => (emailRef.current = value)} />
          </View>
          <View style={styles.inp}>
            <Text style={styles.text}>Password</Text>
            <Input placeholder='Password' secureTextEntry={true} onChangeText={value => (passwordRef.current = value)} />
          </View>
          <View style={styles.button}>
            <SignIn title='Submit' onPress={onSubmit} />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.signupText}>Don't have an account? </Text>
          <Pressable onPress={() => router.push('signup')}>
            <Text style={[styles.signupText, { color: 'green' }]}>Sign Up</Text>
          </Pressable>
        </View>
      </View>
    </ScreenWrapper>
  );
};

export default Login;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: wp(100),
    alignItems: 'center',
  },
  logo: {
    width: wp(25),
    height: hp(5),
  },
  welcomeText: {
    fontSize: hp(3.5),
    fontWeight: 'bold',
    paddingTop: 50,
    paddingLeft: 10,
  },
  form: {
    paddingTop: 20,
  },
  inp: {
    marginTop: 25,
  },
  button: {
    paddingTop: 35,
    paddingLeft: 10,
    paddingRight: 10,
  },
  container: {
    backgroundColor: '#D9F8DB',
    height: hp(100),
  },
  text: {
    fontSize: 15,
    paddingLeft: 17,
    paddingBottom: 5,
    fontWeight: 'bold',
  },
  footer: {
    flex: 1,
    flexDirection: 'row',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: wp(3.5),
    paddingTop: 200,
  },
});
