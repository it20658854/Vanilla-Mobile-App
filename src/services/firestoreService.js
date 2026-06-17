import firestore from '@react-native-firebase/firestore';

export const createHarvest = async (year, harvestNumber, data) => {
  try {
    const harvestName = `Harvest${harvestNumber}`;

    const yearRef = firestore()
      .collection('Quality')
      .doc(year.toString());

    //  CREATE YEAR DOCUMENT (THIS WAS MISSING)
    await yearRef.set(
      {
        year: year.toString(),
        createdAt: firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    // Create harvest
    await yearRef
      .collection('Harvests')
      .doc(harvestName)
      .set({
        ...data,
        harvestNumber,
        createdAt: firestore.FieldValue.serverTimestamp(),
      });

    console.log(`${harvestName} added successfully`);
  } catch (error) {
    console.log("Error adding harvest:", error);
  }
};

export const getAllHarvestsByYear = async (year) => {
  try {
    if (!year) {
      console.log("Year is missing");
      return [];
    }

    const snapshot = await firestore()
      .collection('Quality')
      .doc(year.toString())   // force string
      .collection('Harvests')
      .orderBy('createdAt', 'desc')
      .get();

    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    return data;
  } catch (error) {
    console.log("Error fetching harvests:", error);
    return [];
  }
};

export const deleteHarvest = async (year, harvestNumber) => {
  try {
    const harvestName = `Harvest${harvestNumber}`;

    await firestore()
      .collection('Quality')
      .doc(year.toString())
      .collection('Harvests')
      .doc(harvestName)
      .delete();

    console.log(`${harvestName} deleted successfully`);
  } catch (error) {
    console.log("Error deleting harvest:", error);
  }
};


export const getAllYears = async () => {
  try {
    const snapshot = await firestore()
      .collection('Quality')
      .get();

    const years = snapshot.docs.map(doc => doc.id);

    return years;
  } catch (error) {
    console.log("Error fetching years:", error);
    return [];
  }
};

export const deleteHarvestById = async (year, harvestId) => {
  try {
    await firestore()
      .collection('Quality')
      .doc(year.toString())
      .collection('Harvests')
      .doc(harvestId)
      .delete();

    console.log("Harvest deleted successfully");
  } catch (error) {
    console.log("Error deleting harvest:", error);
  }
};

// Fetch all harvesting data
export const getAllHarvestingData = async () => {
  try {
    const yearsSnapshot = await firestore().collection("Quality").get();
    const result = [];

    for (const yearDoc of yearsSnapshot.docs) {
      const year = yearDoc.id;

      const harvestSnapshot = await firestore()
        .collection("Quality")
        .doc(year)
        .collection("Harvests")
        .orderBy("createdAt", "desc")
        .get();

      const harvests = harvestSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      result.push({
        year,
        harvests,
      });
    }

    return result;
  } catch (error) {
    console.log("Error fetching all harvesting data:", error);
    return [];
  }
};

// Delete all harvesting data
export const deleteAllHarvestingData = async () => {
  try {
    const yearsSnapshot = await firestore().collection("Quality").get();

    for (const yearDoc of yearsSnapshot.docs) {
      const year = yearDoc.id;

      const harvestSnapshot = await firestore()
        .collection("Quality")
        .doc(year)
        .collection("Harvests")
        .get();

      const batch = firestore().batch();
      harvestSnapshot.docs.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();

      await firestore().collection("Quality").doc(year).delete();
    }

    return true;
  } catch (error) {
    console.log("Error deleting all harvesting data:", error);
    return false;
  }
};


export const updateHarvestCount = async (year, session, countData) => {
  try {
    const harvestId = `Harvest${session}`;

    const harvestRef = firestore()
      .collection('Quality')
      .doc(year.toString())
      .collection('Harvests')
      .doc(harvestId);

    await harvestRef.update({
      Count: {
        GradeA: countData?.GradeA || 0,
        GradeB: countData?.GradeB || 0,
        GradeC: countData?.GradeC || 0,
      },
      updatedAt: firestore.FieldValue.serverTimestamp(),
    });

    console.log(`${harvestId} Count updated successfully`);
  } catch (error) {
    console.log('Error updating harvest count:', error);
    throw error;
  }
};