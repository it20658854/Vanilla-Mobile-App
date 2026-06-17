import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  Share,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {
  getAllHarvestsByYear,
  getAllYears,
} from './../services/firestoreService';
import { deleteHarvest } from './../services/firestoreService'; // Import delete function
import { listenData, resetHarvestData } from './../services/realtimeService';
import RNFS from 'react-native-fs';
import RNPrint from 'react-native-print';

const NAVY = '#1E293B';
const PRIMARY_TEAL = '#10B981';

const HarvestHistoryScreen = () => {
  const [expanded, setExpanded] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [harvestList, setHarvestList] = useState([]);
  const [allYears, setAllYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingYears, setLoadingYears] = useState(true);
  const [qualityData, setQualityData] = useState(null);

  useFocusEffect(
    useCallback(() => {
      const unsubscribe = listenData(data => {
        console.log('Realtime Data:', data);
        setQualityData(data);
      });

      return () => unsubscribe();
    }, []),
  );

  // Fetch all years when screen gains focus
  useFocusEffect(
    useCallback(() => {
      const fetchYears = async () => {
        setLoadingYears(true);
        try {
          const years = await getAllYears();
          const sortedYears = years.sort((a, b) => b - a);
          setAllYears(sortedYears);
          setSelectedYear(sortedYears[0] || new Date().getFullYear());
        } catch (error) {
          console.log('Error fetching years:', error);
        } finally {
          setLoadingYears(false);
        }
      };
      fetchYears();
    }, []),
  );

  // Fetch harvest sessions when year changes or screen is focused
  useFocusEffect(
    useCallback(() => {
      if (selectedYear == null) return;
      const loadHarvests = async () => {
        setLoading(true);
        try {
          const data = await getAllHarvestsByYear(selectedYear);
          setHarvestList(data);
        } catch (error) {
          console.log('Error loading harvests:', error);
          setHarvestList([]);
        } finally {
          setLoading(false);
        }
      };
      loadHarvests();
    }, [selectedYear]),
  );

  const toggleExpand = id => setExpanded(expanded === id ? null : id);

  const handleDelete = harvestNumber => {
    if (
      qualityData.Harvest.Start === 1 &&
      qualityData.Harvest.harvestNumber === harvestNumber
    ) {
      Alert.alert('Error', 'Cannot delete an active harvest.');
      return;
    }
    Alert.alert(
      'Delete Harvest',
      `Are you sure you want to delete Harvest #${harvestNumber}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteHarvest(selectedYear, harvestNumber);
              setHarvestList(prev =>
                prev.filter(h => h.harvestNumber !== harvestNumber),
              );
              await resetHarvestData();
              Alert.alert('Success', `Harvest #${harvestNumber} deleted.`);
            } catch (error) {
              console.log('Delete error:', error);
              Alert.alert('Error', 'Failed to delete harvest.');
            }
          },
        },
      ],
    );
  };

  const handleExportPDF = async () => {
    if (!harvestList.length) {
      Alert.alert('No Data', 'No harvest records to export.');
      return;
    }

    try {
      const totalA = harvestList.reduce(
        (sum, h) => sum + (h?.Count?.GradeA || 0),
        0,
      );
      const totalB = harvestList.reduce(
        (sum, h) => sum + (h?.Count?.GradeB || 0),
        0,
      );
      const totalC = harvestList.reduce(
        (sum, h) => sum + (h?.Count?.GradeC || 0),
        0,
      );
      const grandTotal = totalA + totalB + totalC;

      const rows = harvestList
        .map(
          (h, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${h.harvestNumber}</td>
        <td>${new Date(h.createdAt?.toDate()).toLocaleString()}</td>
        <td>${h?.Count?.GradeA || 0}</td>
        <td>${h?.Count?.GradeB || 0}</td>
        <td>${h?.Count?.GradeC || 0}</td>
        <td>${
          (h?.Count?.GradeA || 0) +
          (h?.Count?.GradeB || 0) +
          (h?.Count?.GradeC || 0)
        }</td>
      </tr>
    `,
        )
        .join('');

      const htmlContent = `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: Arial; padding: 20px; }
            h1 { text-align: center; color: #1E293B; font-size: 20px; }
            p { font-size: 13px; color: #64748B; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: center; font-size: 12px; }
            th { background-color: #10B981; color: white; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .summary { margin-top: 24px; padding: 16px; background: #F0FDF4; border-radius: 8px; }
            .summary p { text-align: left; font-weight: bold; color: #1E293B; margin: 4px 0; }
          </style>
        </head>
        <body>
          <h1>Harvest Annual Report</h1>
          <p>Year: ${selectedYear} &nbsp;|&nbsp; Generated: ${new Date().toLocaleDateString()}</p>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Harvest No</th>
                <th>Date</th>
                <th>Grade A</th>
                <th>Grade B</th>
                <th>Grade C</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>

          <div class="summary">
            <p>Total Grade A: ${totalA}</p>
            <p>Total Grade B: ${totalB}</p>
            <p>Total Grade C: ${totalC}</p>
            <p>Grand Total Yield: ${grandTotal} units</p>
          </div>
        </body>
      </html>
    `;

      // Opens Android's built-in Print dialog → user can Save as PDF
      await RNPrint.print({ html: htmlContent });
    } catch (error) {
      console.log('Export error:', error);
      Alert.alert('Error', 'Failed to export report.');
    }
  };

  const renderYearButton = year => {
    const active = selectedYear === year;
    return (
      <TouchableOpacity
        key={year}
        onPress={() => setSelectedYear(year)}
        style={[styles.yearButton, active && styles.yearButtonActive]}
      >
        <Text style={[styles.yearText, active && styles.yearTextActive]}>
          {year}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSession = (id, title, date, data, harvestNumber) => {
    const isOpen = expanded === id;

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => toggleExpand(id)}
        >
          <View style={styles.row}>
            <View style={styles.iconBox}>
              <Icon name="inventory-2" size={24} color={PRIMARY_TEAL} />
            </View>
            <View>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.date}>{date}</Text>
            </View>
          </View>
          <Icon
            name="expand-more"
            size={24}
            color="#ccc"
            style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}
          />
        </TouchableOpacity>

        {isOpen && (
          <View style={styles.details}>
            {data ? (
              <>
                <View style={styles.gradeRow}>
                  <View style={styles.gradeBox}>
                    <Text style={styles.gradeLabel}>Grade A</Text>
                    <Text style={[styles.gradeValue, { color: '#10B981' }]}>
                      {data.a}
                    </Text>
                  </View>

                  <View style={styles.gradeBox}>
                    <Text style={styles.gradeLabel}>Grade B</Text>
                    <Text style={[styles.gradeValue, { color: '#F59E0B' }]}>
                      {data.b}
                    </Text>
                  </View>

                  <View style={styles.gradeBox}>
                    <Text style={styles.gradeLabel}>Grade C</Text>
                    <Text style={[styles.gradeValue, { color: '#EF4444' }]}>
                      {data.c}
                    </Text>
                  </View>
                </View>

                <Text style={styles.total}>
                  Total Yield: {data.total} units
                </Text>

                {/* DELETE BUTTON */}
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(harvestNumber)}
                >
                  <Icon name="delete" size={18} color="#fff" />
                  <Text style={styles.deleteText}>Delete Harvest</Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.loadingText}>
                Detailed breakdown loading...
              </Text>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.titleHeader}>Harvest History</Text>
          </View>
          <Text style={styles.subtitle}>Monitoring quality records</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {/* SELECT YEAR */}
        <Text style={styles.sectionTitle}>Select Year</Text>
        {loadingYears ? (
          <ActivityIndicator
            size="small"
            color={PRIMARY_TEAL}
            style={{ marginVertical: 10 }}
          />
        ) : allYears.length === 0 ? (
          <Text
            style={{ color: '#999', fontStyle: 'italic', marginVertical: 20 }}
          >
            No years found.
          </Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 20 }}
          >
            {allYears.map(year => renderYearButton(year))}
          </ScrollView>
        )}

        {/* SESSIONS */}
        <Text style={styles.sectionTitle}>
          Recent Sessions ({selectedYear || '...'})
        </Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={PRIMARY_TEAL}
            style={{ marginVertical: 20 }}
          />
        ) : harvestList.length === 0 ? (
          <Text
            style={{ color: '#999', fontStyle: 'italic', marginVertical: 20 }}
          >
            No harvest sessions found for {selectedYear}.
          </Text>
        ) : (
          harvestList.map(harvest => (
            <View key={harvest.id}>
              {renderSession(
                harvest.id,
                `Harvest Session #${harvest.harvestNumber}`,
                new Date(harvest.createdAt?.toDate()).toLocaleString(),
                {
                  a: harvest?.Count?.GradeA || 0,
                  b: harvest?.Count?.GradeB || 0,
                  c: harvest?.Count?.GradeC || 0,
                  total:
                    (harvest?.Count?.GradeA || 0) +
                    (harvest?.Count?.GradeB || 0) +
                    (harvest?.Count?.GradeC || 0),
                },
                harvest.harvestNumber,
              )}
            </View>
          ))
        )}

        <TouchableOpacity style={styles.exportBtn} onPress={handleExportPDF}>
          <Icon name="download" size={20} color="#fff" />
          <Text style={styles.exportText}>Export Annual Report</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HarvestHistoryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  titleHeader: {
    fontSize: 24,
    fontWeight: 'bold',
    color: NAVY,
    marginRight: 8,
  },
  subtitle: { fontSize: 12, color: '#64748B' },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#999',
    marginBottom: 10,
  },

  yearButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 30,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  yearButtonActive: {
    backgroundColor: PRIMARY_TEAL,
    borderColor: PRIMARY_TEAL,
  },
  yearText: { color: '#555', fontWeight: '500' },
  yearTextActive: { color: '#fff' },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 15,
    padding: 15,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  title: { fontWeight: 'bold', fontSize: 16 },
  date: { fontSize: 12, color: '#666' },
  details: { marginTop: 15 },
  gradeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  gradeBox: { alignItems: 'center' },
  gradeLabel: { fontSize: 10, color: '#999' },
  gradeValue: { fontSize: 18, fontWeight: 'bold' },
  total: { fontWeight: '600' },
  loadingText: { fontStyle: 'italic', color: '#999', marginVertical: 10 },

  exportBtn: {
    backgroundColor: '#111827',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exportText: { color: '#fff', marginLeft: 10, fontWeight: 'bold' },

  deleteBtn: {
    marginTop: 15,
    backgroundColor: '#EF4444',
    padding: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { color: '#fff', marginLeft: 5, fontWeight: 'bold' },
});
