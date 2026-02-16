import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api/client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async (username, password) => {
    try {
        const response = await api.post('/auth/signin', { username, password });
        // Backend now returns { accessToken, id, username, email, fullName, phoneNumber, roles }
        const { accessToken, ...user } = response.data;
        setUserToken(accessToken);
        setUserInfo(user);
        await AsyncStorage.setItem('userToken', accessToken);
        await AsyncStorage.setItem('userInfo', JSON.stringify(user));
        
        // Set default header
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    } catch (e) {
        console.log(e);
        throw e;
    }
  };

  const logout = async () => {
    setUserToken(null);
    setUserInfo(null);
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userInfo');
    delete api.defaults.headers.common['Authorization'];
  };

  const checkTokenValidity = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userInfoStr = await AsyncStorage.getItem('userInfo');
      
      if (token && userInfoStr) {
        // Set header and restore session (skip validation for now)
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUserToken(token);
        setUserInfo(JSON.parse(userInfoStr));
      }
    } catch (e) {
      console.log(`Token check error: ${e}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkTokenValidity();
  }, []);

  return (
    <AuthContext.Provider value={{ login, logout, isLoading, userToken, userInfo }}>
      {children}
    </AuthContext.Provider>
  );
};
