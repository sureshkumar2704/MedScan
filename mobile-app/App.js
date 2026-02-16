import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthContext, AuthProvider } from './src/context/AuthContext';
import { View, ActivityIndicator } from 'react-native';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

import DashboardScreen from './src/screens/DashboardScreen';
import AddMedicineScreen from './src/screens/AddMedicineScreen';
import GroupScreen from './src/screens/GroupScreen';
import AddGroupScreen from './src/screens/AddGroupScreen';
import GroupDetailsScreen from './src/screens/GroupDetailsScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ScanPrescriptionScreen from './src/screens/ScanPrescriptionScreen';
// Temporarily using Dashboard as Home
// We will add AddMedicine and Groups screens later

const Stack = createNativeStackNavigator();

const AppNav = () => {
    const { isLoading, userToken } = useContext(AuthContext);

    if (isLoading) {
        return (
            <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
                <ActivityIndicator size={'large'} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator>
                {userToken !== null ? (
                    <>
                        <Stack.Screen name="Dashboard" component={DashboardScreen} />
                        <Stack.Screen name="AddMedicine" component={AddMedicineScreen} />
                        <Stack.Screen name="Groups" component={GroupScreen} />
                        <Stack.Screen name="AddGroup" component={AddGroupScreen} />
                        <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
                        <Stack.Screen name="History" component={HistoryScreen} />
                        <Stack.Screen name="ScanPrescription" component={ScanPrescriptionScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Register" component={RegisterScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

import { registerForPushNotificationsAsync } from './src/services/NotificationService';

export default function App() {
  React.useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  return (
    <AuthProvider>
      <AppNav />
    </AuthProvider>
  );
}
