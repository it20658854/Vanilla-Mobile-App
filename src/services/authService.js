import auth from '@react-native-firebase/auth';

export const registerUser = async (email, password) => {
  return await auth().createUserWithEmailAndPassword(email, password);
};

export const loginUser = async (email, password) => {
  return await auth().signInWithEmailAndPassword(email, password);
};

export const logoutUser = async () => {
  return await auth().signOut();
};