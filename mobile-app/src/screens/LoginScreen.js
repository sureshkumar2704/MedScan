import React, { useContext, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { API_URL } from '../api/client';

const LoginScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);

  const handleLogin = () => {
    const usernameTrimmed = (username || '').trim();
    const passwordTrimmed = (password || '').trim();

    if (!usernameTrimmed || !passwordTrimmed) {
        Alert.alert("Error", "Please fill in all fields");
        return;
    }
    login(usernameTrimmed, passwordTrimmed).catch(err => {
        const status = err?.response?.status;
        if (status === 401) {
          Alert.alert('Login Failed', 'Invalid username or password');
          return;
        }

        const message = err?.message || 'Unknown error';
        if (message.toLowerCase().includes('network')) {
          Alert.alert('Login Failed', `Cannot reach server.\n\nAPI: ${API_URL}`);
          return;
        }

        Alert.alert('Login Failed', `Server error (${status || 'no status'}): ${message}`);
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MedScan Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Username / Email / Phone"
        placeholderTextColor={'grey'}
        value={username}
        onChangeText={text => setUsername(text)}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={'grey'}
        value={password}
        onChangeText={text => setPassword((text))}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button title="Login" onPress={handleLogin} />

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Don't have an account? Register</Text>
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
    // backgroundColor: 'black',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  input: {
    width: '100%',
    height: 40,
    color: 'black',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  link: {
    marginTop: 20,
    color: 'blue',
  },
});

export default LoginScreen;
