import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import RegisterEventScreen from '../screens/RegisterEventScreen';
import EventsScreen from '../screens/EventsScreen';

export type RootStackParamList = {
  Register: undefined;
  Events: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Register">
        <Stack.Screen name="Register" component={RegisterEventScreen} options={{ title: 'Registrar evento' }} />
        <Stack.Screen name="Events" component={EventsScreen} options={{ title: 'Eventos' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
