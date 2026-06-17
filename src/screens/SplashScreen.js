import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';
import RNBootSplash from 'react-native-bootsplash';

export default function SplashScreen({ navigation }) {

  useEffect(() => {
    let timer;

    const init = async () => {
      try {
        await RNBootSplash.hide({ fade: true });

        timer = setTimeout(() => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'Root' }],
          });
        }, 2000);

      } catch (e) {
        console.log(e);
      }
    };

    init();

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <LottieView
        source={require('../../assets/animations/splash.json')}
        autoPlay
        loop
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: 250,
    height: 250,
  },
});