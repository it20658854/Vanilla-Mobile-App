import database from '@react-native-firebase/database';

export const listenData = callback => {
  const ref = database().ref('Quality');

  const onValueChange = ref.on('value', snapshot => {
    callback(snapshot.val());
  });

  // Return unsubscribe function
  return () => ref.off('value', onValueChange);
};

export const toggleHarvestStart = async currentValue => {
  try {
    const newValue = currentValue === 1 ? 0 : 1;

    await database().ref('Quality/Harvest').update({
      Start: newValue,
      updatedAt: database.ServerValue.TIMESTAMP,
    });

    console.log('Harvest Start updated to:', newValue);
  } catch (error) {
    console.log('Error updating Harvest Start:', error);
  }
};

export const updateHarvestData = async data => {
  try {
    await database()
      .ref(`Quality/Harvest/`)
      .update({
        ...data,
        updatedAt: database.ServerValue.TIMESTAMP,
      });

    console.log(`Harvest data updated successfully`);
  } catch (error) {
    console.log(`Error updating Harvest data:`, error);
  }
};

export const resetHarvestData = async () => {
  try {
    await database().ref(`Quality/Harvest/`).set({
      Start: 0,
      updatedAt: database.ServerValue.TIMESTAMP,
    });
    await database().ref(`Quality/Count`).set({
      GradeA: 0,
      GradeB: 0,
      GradeC: 0,
    });
    console.log('Harvest data reset successfully');
  } catch (error) {
    console.log('Error resetting Harvest data:', error);
  }
};

export const restCounts = async () => {
  try {
    await database().ref(`Quality/Count/`).set({
      GradeA: 0,
      GradeB: 0,
      GradeC: 0,
    });
    console.log('Harvest counts reset successfully');
  } catch (error) {
    console.log('Error resetting Harvest counts:', error);
  }
};

export const reset = async () => {
  try {
    await database().ref(`Quality/Count/`).set({
      GradeA: 0,
      GradeB: 0,
      GradeC: 0,
    });
    await database().ref(`Quality/Realtime/`).set({
      Moisture: 0,
      Weight: 0,
    });
    await database().ref(`Quality/Action/`).set({
      B: 0,
      Brightness: 0,
      Density: 0,
      G: 0,
      Grade: "",
      Length: 0,
      Moisture:0,
      R:0,
      Ratio:0,
      Width:0,
      weight:0,
      Status:0
    });
    console.log('Harvest counts reset successfully');
  } catch (error) {
    console.log('Error resetting Harvest counts:', error);
  }
};
