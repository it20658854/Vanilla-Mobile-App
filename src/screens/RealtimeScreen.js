import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { listenData, resetHarvestData, toggleHarvestStart, updateHarvestData, restCounts, reset } from './../services/realtimeService';
import { useFocusEffect } from '@react-navigation/native';
import {
  getAllHarvestsByYear,
  createHarvest,
  updateHarvestCount,
} from './../services/firestoreService';

const PRIMARY_TEAL = '#0D9488';
const NAVY = '#1E293B';
const BACKGROUND = '#F8FAFC';
const MINT = '#2DD4BF';

const DashboardScreen = () => {
  const [harvestModalVisible, setHarvestModalVisible] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [session, setSession] = useState('0');

  const [harvestListVisible, setHarvestListVisible] = useState(false);
  const [qualityData, setQualityData] = useState(null);
  const [harvestList, setHarvestList] = useState([]);
  const [selectedHarvest, setSelectedHarvest] = useState(null); // used when user picks a harvest from the list

  // subscribe to realtime data only when the tab is focused; helps conserve resources
  useFocusEffect(
    useCallback(() => {
      const unsubscribe = listenData(data => {
        console.log('Realtime Data:', data);
        setQualityData(data);
      });

      return () => unsubscribe();
    }, [year])
  );

  // load harvests whenever the screen is focused or the year changes
  useFocusEffect(
    useCallback(() => {
      const loadHarvests = async () => {
        const data = await getAllHarvestsByYear(year);
        setSession((data.length + 1).toString()); // Auto increment session number
        setHarvestList(data);
        console.log('Harvests for year', year, ':', data);

        if(data.length ===  0){
          resetHarvestData();
        }

        if (data.length > 0 && !qualityData?.Harvest?.session) {
          // auto‑select latest harvest and push it to realtime
          setSelectedHarvest(data[0]);
          updateHarvestData(data[0]);
        }
      };

      loadHarvests();
    }, [year])
  );

  // whenever the user picks a harvest, notify realtime service
  useEffect(() => {
    if (selectedHarvest) {
      console.log('selectedHarvest changed:', selectedHarvest);
      updateHarvestData(selectedHarvest);
    }
  }, [selectedHarvest]);

  useEffect(() => {
    console.log('harvestModalVisible:', harvestModalVisible);
  }, [harvestModalVisible]);

  const handleCreateHarvest = async () => {
    try {
      if (!year || !session) {
        Alert.alert('Validation error', 'Please enter Year and Session');
        return;
      }

      // Get existing harvests of this year
      const existingHarvests = await getAllHarvestsByYear(year);

      // Auto generate next harvest number
      const nextHarvestNumber = existingHarvests.length + 1;

      // Call your function
      await createHarvest(year, nextHarvestNumber, {
        session: session,
        year: year,
        status: 'Active', // optional
      });

      console.log('Harvest Created Successfully');

      // Close modal
      setHarvestModalVisible(false);

      // Reload harvest list
      const updatedHarvests = await getAllHarvestsByYear(year);
      setHarvestList(updatedHarvests);

      // Auto select latest
      if (updatedHarvests.length > 0) {
        updateHarvestData(updatedHarvests[0]);
      }

      // Clear input
      setSession('');
    } catch (error) {
      console.log('Error creating harvest:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Live Quality</Text>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>Quality Analysis Stream</Text>
        </View>
        <TouchableOpacity
          style={styles.harvestBox}
          onPress={() => setHarvestListVisible(true)}
        >
          <Text style={styles.harvestText}>
            Harvest Session: {qualityData?.Harvest?.session || '0'}
          </Text>
          <Text style={styles.yearText}>Year: {qualityData?.Harvest?.year || 'N/A'}</Text>
        </TouchableOpacity>
        {/* <View style={styles.harvestBox}> */}

        {/* </View> */}
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* TOP CARDS */}
        <View style={styles.cardGrid}>
          <View style={styles.card}>
            <Text style={styles.bigValue}>
              {(qualityData?.Action.Moisture || 0).toFixed(2)}%
            </Text>
            <Text style={styles.label}>Moisture Content</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.bigValue}>
              {(qualityData?.Action.Weight || 0).toFixed(2)}g
            </Text>
            <Text style={styles.label}>Individual Weight</Text>
          </View>
        </View>

        {/* DARK MAIN CARD */}
        <View style={styles.darkCard}>
          <LinearGradient
            colors={['#1E293B', '#0f172a']}
            style={styles.darkGradient}
          >
            <Text style={styles.processing}>PROCESSING NOW</Text>
            <Text style={styles.gradeTitle}>{qualityData?.Action.Grade || 'Unknown'} Vanilla</Text>

            <View style={styles.specGrid}>
              <Spec
                label="Length"
                value={`${(qualityData?.Action.Length || 0).toFixed(2)} cm`}
              />
              <Spec
                label="Width"
                value={`${(qualityData?.Action.Width || 0).toFixed(2)} cm`}
              />
              <Spec
                label="Density"
                value={`${(qualityData?.Action.Density || 0).toFixed(2)} kg/m³`}
              />
              {/* <Spec label="Color Analysis" value={qualityData?.Action.Color || "Dark Brown"} /> */}
              <Spec
                label="Color Analysis"
                value={
                  'rgb(' +
                    (qualityData?.Action.R || 0) +
                    ',' +
                    (qualityData?.Action.G || 0) +
                    ',' +
                    (qualityData?.Action.B || 0) +
                    ')' || 'rgb(101,67,33)'
                }
                isColor
              />
              <Spec
                label="Brightness"
                value={`${(qualityData?.Action.Brightness || 0).toFixed(2)}%`}
                highlight
              />
              <Spec
                label="Ratio"
                value={(qualityData?.Action.Ratio || 0).toFixed(2)}
                highlight
              />
            </View>
          </LinearGradient>
        </View>

        {/* SESSION COUNT */}
        <View style={{ marginTop: 20 }}>
          <View style={styles.sessionHeader}>
            <Text style={styles.sessionTitle}>SESSION LIVE COUNT</Text>
            <Text style={styles.totalText}>Total: 8 Units</Text>
          </View>

          <View style={styles.sessionGrid}>
            <SessionCard
              color="#10B981"
              count={qualityData?.Count?.GradeA || 0}
              label="Grade A"
            />
            <SessionCard
              color="#F59E0B"
              count={qualityData?.Count?.GradeB || 0}
              label="Grade B"
            />
            <SessionCard
              color="#F43F5E"
              count={qualityData?.Count?.GradeC || 0}
              label="Grade C"
            />
          </View>
        </View>

        {/* STOP BUTTON */}
        <TouchableOpacity
          style={[
            styles.stopButton,
            { backgroundColor: qualityData?.Harvest?.Start === 1 ? '#FEE2E2' : '#DCFCE7' },
          ]}
          onPress={() => {
            if (qualityData?.Harvest?.session) {
              if(qualityData?.Harvest?.Start === 1){
                updateHarvestCount(qualityData.Harvest.year,qualityData.Harvest.session,qualityData?.Count);
              }
              toggleHarvestStart(qualityData?.Harvest?.Start || 0);
            }else{
              Alert.alert('No Active Harvest', 'Please create and select a harvest session before starting.');
            }
          }}
        >
          <Text
            style={[
              styles.stopText,
              { color: qualityData?.Harvest?.Start === 1 ? '#F43F5E' : '#16A34A' },
            ]}
          >
            {qualityData?.Harvest?.Start === 1 ? 'Stop Session' : 'Start Session'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.stopButton,
            { backgroundColor:  '#f8be40'  },
          ]}
          onPress={() => {
            reset()
          }}
        >
          <Text
            style={[
              styles.stopText,
              { color: '#ee6204' },
            ]}
          >
            Reset Session
          </Text>
        </TouchableOpacity>

      </ScrollView>
      {/* FLOATING BUTTON */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
                console.log('FAB pressed, opening harvest modal');
                setHarvestModalVisible(true);
              }}
      >
        <Icon name="add" size={30} color="#fff" />
      </TouchableOpacity>
      <Modal transparent animationType="fade" visible={harvestModalVisible} presentationStyle="overFullScreen">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Create New Harvest</Text>

            <View style={{ marginTop: 20 }}>
              <Text style={styles.inputLabel}>YEAR</Text>
              <TextInput
                style={styles.input}
                value={year}
                onChangeText={setYear}
              />

              <Text style={[styles.inputLabel, { marginTop: 15 }]}>
                SESSION
              </Text>
              <TextInput
                style={styles.input}
                value={session}
                onChangeText={setSession}
              />
            </View>

            <View style={{ marginTop: 30 }}>
              <TouchableOpacity
                style={styles.startButton}
                onPress={handleCreateHarvest}
              >
                <Text style={styles.startText}>Create</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setHarvestModalVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal transparent animationType="fade" visible={harvestListVisible} presentationStyle="overFullScreen">
        <View style={styles.modalOverlay}>
          <View style={styles.listModalContainer}>
            <Text style={styles.modalTitle}>Harvests - {year}</Text>

            <ScrollView style={{ marginTop: 20 }}>
              {harvestList.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.harvestItem}
                  onPress={() => {
                    setSelectedHarvest(item);
                    updateHarvestData(item);
                    restCounts()
                    setHarvestListVisible(false);
                  }}
                >
                  <View>
                    <Text style={styles.harvestItemTitle}>
                      Harvest Session: {item.harvestNumber}
                    </Text>
                    <Text style={styles.harvestItemSub}>{item.id}</Text>
                  </View>

                  <Icon name="chevron-forward" size={20} color="#94A3B8" />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              onPress={() => setHarvestListVisible(false)}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const Spec = ({ label, value, highlight, isColor }) => (
  <View style={{ width: '50%', marginBottom: 15 }}>
    <Text style={styles.specLabel}>{label}</Text>

    {isColor ? (
      <View
        style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}
      >
        {/* Color Circle */}
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: value,
            marginRight: 8,
            borderWidth: 1,
            borderColor: '#ccc',
          }}
        />

        {/* RGB Text */}
        <Text style={[styles.specValue, highlight && { color: MINT }]}>
          {value}
        </Text>
      </View>
    ) : (
      <Text style={[styles.specValue, highlight && { color: MINT }]}>
        {value}
      </Text>
    )}
  </View>
);

const SessionCard = ({ color, count, label }) => (
  <View style={styles.sessionCard}>
    <View style={[styles.sessionBar, { backgroundColor: color }]} />
    <Text style={styles.sessionCount}>{count}</Text>
    <Text style={styles.sessionLabel}>{label}</Text>
  </View>
);

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: NAVY,
    marginRight: 8,
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 4,
  },

  liveText: {
    fontSize: 10,
    color: '#059669',
    fontWeight: 'bold',
  },

  subtitle: {
    fontSize: 12,
    color: '#64748B',
  },

  harvestBox: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  harvestText: {
    fontSize: 10,
    color: PRIMARY_TEAL,
    fontWeight: 'bold',
  },

  yearText: {
    fontSize: 10,
    color: '#64748B',
  },

  cardGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },

  card: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 20,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },

  optimal: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: 'bold',
    alignSelf: 'flex-end',
  },

  bigValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 20,
  },

  label: {
    fontSize: 12,
    color: '#94A3B8',
  },

  darkCard: {
    marginTop: 25,
    marginHorizontal: 20,
    borderRadius: 30,
    overflow: 'hidden',
  },

  darkGradient: {
    padding: 25,
  },

  processing: {
    fontSize: 10,
    color: '#2DD4BF',
    letterSpacing: 2,
  },

  gradeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },

  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  specLabel: {
    fontSize: 10,
    color: '#94A3B8',
  },

  specValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },

  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },

  sessionTitle: {
    fontSize: 10,
    color: '#94A3B8',
    letterSpacing: 2,
  },

  totalText: {
    fontSize: 12,
    color: PRIMARY_TEAL,
  },

  sessionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 10,
  },

  sessionCard: {
    backgroundColor: '#fff',
    width: '30%',
    padding: 15,
    borderRadius: 20,
    alignItems: 'center',
  },

  sessionBar: {
    width: 30,
    height: 4,
    borderRadius: 4,
    marginBottom: 8,
  },

  sessionCount: {
    fontSize: 22,
    fontWeight: 'bold',
  },

  sessionLabel: {
    fontSize: 10,
    color: '#94A3B8',
  },

  stopButton: {
    marginTop: 25,
    marginHorizontal: 20,
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  stopText: {
    color: '#F43F5E',
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: PRIMARY_TEAL,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },

  fabIcon: {
    fontSize: 28,
    color: '#fff',
    fontWeight: 'bold',
  },

  /* ---------- MODAL ---------- */

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    zIndex: 1000,          // ensure overlay is on top on Android
    elevation: 1000,
  },

  modalContainer: {
    width: '100%',
    maxWidth: 350,
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 25,
  },

  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: NAVY,
  },

  inputLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#94A3B8',
    letterSpacing: 1,
  },

  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#CCFBF1',
    borderRadius: 15,
    padding: 12,
    marginTop: 5,
    fontWeight: '600',
  },

  startButton: {
    backgroundColor: PRIMARY_TEAL,
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
  },

  startText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

  cancelButton: {
    marginTop: 15,
    alignItems: 'center',
  },

  cancelText: {
    color: '#64748B',
    fontWeight: '600',
  },
  listModalContainer: {
    width: '100%',
    maxWidth: 350,
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 25,
    maxHeight: '70%',
  },

  harvestItem: {
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  harvestItemTitle: {
    fontWeight: 'bold',
    color: NAVY,
  },

  harvestItemSub: {
    fontSize: 12,
    color: '#64748B',
  },
});

export default DashboardScreen;
