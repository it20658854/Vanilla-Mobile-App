import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import { getAllHarvestingData, deleteAllHarvestingData } from "../services/firestoreService"; // <-- import service
import { resetHarvestData } from "../services/realtimeService"; // <-- import real-time reset function
import { listenData } from './../services/realtimeService';

const PRIMARY_TEAL = "#0D9488";
const NAVY = "#1E293B";
const BACKGROUND = "#F8FAFC";
const DANGER = "#E11D48";

const SettingsScreen = () => {
  const [harvestData, setHarvestData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qualityData, setQualityData] = useState(null);

   useFocusEffect(
        useCallback(() => {
          const unsubscribe = listenData(data => {
            console.log('Realtime Data:', data);
            setQualityData(data);
          });
    
          return () => unsubscribe();
        }, [])
      );

  // Fetch harvest data when screen is focused
  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        setLoading(true);
        const data = await getAllHarvestingData();
        setHarvestData(data);
        setLoading(false);
      };
      loadData();
    }, [])
  );

  // Refresh data after deletion
  const refreshHarvestData = async () => {
    setLoading(true);
    const data = await getAllHarvestingData();
    setHarvestData(data);
    setLoading(false);
  };

  const handleClearHistory = () => {
      if(qualityData.Harvest.Start===1) {
          Alert.alert('Error', 'Cannot delete an active harvest.');
          return;
        }
    Alert.alert(
      "Clear Harvest History",
      "This action is irreversible. All session records will be permanently deleted.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            const success = await deleteAllHarvestingData();
            setLoading(false);

            if (success) {
              await resetHarvestData(); // Clear real-time data as well
              Alert.alert("Success", "All harvest data deleted successfully.");
              refreshHarvestData(); // Refresh
            } else {
              Alert.alert("Error", "Failed to delete harvest data.");
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>App configuration & history</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Management</Text>

          <View style={styles.card}>
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Sessions Summary</Text>

              {loading ? (
                <ActivityIndicator size="small" color={PRIMARY_TEAL} />
              ) : harvestData.length === 0 ? (
                <Text style={{ color: '#999', fontStyle: 'italic' }}>
                  No session data available
                </Text>
              ) : (
                harvestData.map((yearData) => (
                  <View style={styles.summaryRow} key={yearData.year}>
                    <Text style={styles.year}>{yearData.year}</Text>
                    <Text style={styles.sessionCount}>
                      {yearData.harvests.length} sessions
                    </Text>
                  </View>
                ))
              )}
            </View>

            <TouchableOpacity style={styles.clearButton} onPress={handleClearHistory}>
              <View style={styles.clearLeft}>
                <View style={styles.warningIcon}>
                  <Icon name="warning-outline" size={20} color={DANGER} />
                </View>

                <View>
                  <Text style={styles.clearTitle}>Clear Harvest History</Text>
                  <Text style={styles.clearSub}>
                    Permanently delete all past session data
                  </Text>
                </View>
              </View>

              <Icon name="trash-outline" size={22} color="#FCA5A5" />
            </TouchableOpacity>
          </View>

          <Text style={styles.warningText}>
            This action is irreversible. All session records for previous harvests
            will be purged from the local cache and synchronization queue.
          </Text>
        </View>

        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>Version 2.4.0 (Build 128)</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

// Styles remain the same as your previous code
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BACKGROUND },
  header: { padding: 20, borderBottomWidth: 1, borderColor: "#E2E8F0" },
  title: { fontSize: 24, fontWeight: "bold", color: NAVY, marginRight: 8 },
  subtitle: { fontSize: 12, color: "#64748B" },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#999',
    marginBottom: 10,
  },
  card: { backgroundColor: "#fff", borderRadius: 28, borderWidth: 1, borderColor: "#F1F5F9", overflow: "hidden" },
  summaryContainer: { padding: 20, borderBottomWidth: 1, borderColor: "#F8FAFC" },
  summaryTitle: { fontSize: 12, fontWeight: "bold", marginBottom: 10 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  year: { fontSize: 14, color: "#475569" },
  sessionCount: { fontSize: 14, fontWeight: "600", color: PRIMARY_TEAL },
  clearButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20 },
  clearLeft: { flexDirection: "row", alignItems: "center" },
  warningIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#FFE4E6", justifyContent: "center", alignItems: "center", marginRight: 15 },
  clearTitle: { fontSize: 14, fontWeight: "bold", color: DANGER },
  clearSub: { fontSize: 12, color: "#64748B" },
  warningText: { fontSize: 10, color: "#94A3B8", marginTop: 12, fontStyle: "italic" },
  versionContainer: { marginTop: 40, alignItems: "center" },
  versionText: { fontSize: 10, color: "#CBD5E1", fontWeight: "bold", letterSpacing: 2 },
});