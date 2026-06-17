import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import RealtimeScreen from '../screens/RealtimeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';
import DashboardScreen from '../screens/DashboardScreen';
import Icon from 'react-native-vector-icons/Ionicons';

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Realtime"
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') iconName = 'home';
          if (route.name === 'Realtime') iconName = 'flash';
          if (route.name === 'History') iconName = 'time';
          if (route.name === 'Settings') iconName = 'settings';

          return <Icon name={iconName} size={size} color={color} />;
        },

        tabBarActiveTintColor: '#007bff',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarStyle: { height: 0 }, //  hides without layout glitch
        }}
      />

      <Tab.Screen name="Realtime" component={RealtimeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}