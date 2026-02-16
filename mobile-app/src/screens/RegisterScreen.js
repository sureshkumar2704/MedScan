import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import api from '../api/client';

const RegisterScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const usernameTrimmed = (username || '').trim();
    const passwordTrimmed = (password || '').trim();
    const emailTrimmed = (email || '').trim().toLowerCase();
    const phoneTrimmed = (phoneNumber || '').trim();
    const fullNameTrimmed = (fullName || '').trim();

    if (!usernameTrimmed || !passwordTrimmed || !emailTrimmed || !phoneTrimmed) {
        Alert.alert("Error", "Please fill in all required fields (Username, Email, Phone, Password)");
        return;
    }
    setLoading(true);
    try {
        await api.post('/auth/signup', {
        username: usernameTrimmed,
        email: emailTrimmed,
        password: passwordTrimmed,
        fullName: fullNameTrimmed,
        phoneNumber: phoneTrimmed,
        });
        Alert.alert("Success", "Registration successful. Please login.");
        navigation.navigate('Login');
    } catch (e) {
        const message = e.response?.data?.message || "Something went wrong.";
        Alert.alert("Registration Failed", message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <TextInput
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor={'grey'}
        value={fullName}
        onChangeText={text => setFullName(text)}
      />
      <TextInput
        style={styles.input}
        placeholder="Username *"
        placeholderTextColor={'grey'}
        value={username}
        onChangeText={text => setUsername(text)}
      />
      <TextInput
        style={styles.input}
        placeholder="Email *"
        placeholderTextColor={'grey'}
        value={email}
        onChangeText={text => setEmail(text)}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone Number *"
        placeholderTextColor={'grey'}
        value={phoneNumber}
        onChangeText={text => setPhoneNumber(text)}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Password *"
        placeholderTextColor={'grey'}
        value={password}
        onChangeText={text => setPassword(text)}
        secureTextEntry
      />
      {loading ? (
        <ActivityIndicator size="large" color="#3498db" />
      ) : (
        <Button title="Register" onPress={handleRegister} />
      )}

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
    fontWeight: '700',
  },
  input: {
    width: '100%',
    height: 45,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  link: {
    marginTop: 20,
    color: '#3498db',
    fontWeight: '600',
  },
});

export default RegisterScreen;
