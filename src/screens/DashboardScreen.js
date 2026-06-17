import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

export default function DashboardScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      {/* Grid */}
      <View style={styles.grid}>
        {/* Row 1 */}
        <View style={[styles.row, styles.rowGap]}>
          <TouchableOpacity
            style={[styles.card, { backgroundColor: '#eef2f7' }]}
            onPress={() => navigation.replace('MainTabs')}
          >
            <Icon name="cube-outline" size={36} color="#5e9fdf" />
            <Text style={[styles.cardText, {color:'#5e9fdf'}]}>Quantity Quality</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.card, { backgroundColor: '#eef2f7' }]}>
            <Icon name="construct-outline" size={36} color="#6ca46f" />
            <Text style={[styles.cardText, {color:'#6ca46f'}]}>Temp</Text>
          </TouchableOpacity>
        </View>

        {/* Row 2 */}
        <View style={styles.row}>
          <TouchableOpacity style={[styles.card, { backgroundColor: '#eef2f7' }]}>
            <Icon name="settings-outline" size={36} color="#f3984c" />
            <Text style={[styles.cardText, {color:'#f3984c'}]}>Temp</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.card, { backgroundColor: '#eef2f7' }]}>
            <Icon name="analytics-outline" size={36} color="#a262bd" />
            <Text style={[styles.cardText, {color:'#a262bd'}]}>Temp</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },

  // Grid
  grid: {
    flex: 1,                  // fill remaining height
    justifyContent: 'space-between',
  },

  // Row
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,                 // each row takes half screen height
  },

  // Add vertical gap between rows
  rowGap: {
    marginBottom: 15,        // gap between row 1 and row 2
  },

  // Card
  card: {
    width: '48%',             // two cards per row
    // height:'90%',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
  },

  cardText: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '600',
    
    textAlign: 'center',
  },
});