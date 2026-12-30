import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { StoreProvider, useStore } from './src/lib/store';
import { colors } from './src/lib/theme';
import type { Navigation, Route, RouteName, RouteParams } from './src/navigation/types';
import { CameraBarcodeScreen } from './src/screens/CameraBarcodeScreen';
import { CameraPictureScreen } from './src/screens/CameraPictureScreen';
import { DetailTanamanScreen } from './src/screens/DetailTanamanScreen';
import { ExportTanamanScreen } from './src/screens/ExportTanamanScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { ListDataScreen } from './src/screens/ListDataScreen';
import { PetakScreen } from './src/screens/PetakScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { SyncDataScreen } from './src/screens/SyncDataScreen';
import { SyncLoadingScreen } from './src/screens/SyncLoadingScreen';
import { TanamanFormScreen } from './src/screens/TanamanFormScreen';

const SCREENS: Record<RouteName, React.ComponentType<{ navigation: Navigation; params: RouteParams }>> = {
  SplashScreen,
  SignIn: SignInScreen,
  SyncLoading: SyncLoadingScreen,
  Home: HomeScreen,
  Search: SearchScreen,
  Petak: PetakScreen,
  ListData: ListDataScreen,
  TanamanForm: TanamanFormScreen,
  CameraPicture: CameraPictureScreen,
  CameraBarcode: CameraBarcodeScreen,
  DetailTanaman: DetailTanamanScreen,
  Profile: ProfileScreen,
  SyncData: SyncDataScreen,
  ExportTanaman: ExportTanamanScreen,
};

const DARK_SCREENS: RouteName[] = ['SplashScreen', 'CameraPicture', 'CameraBarcode'];

function RootNavigator() {
  const store = useStore();
  const [stack, setStack] = useState<Route[]>([{ name: 'SplashScreen', params: {} }]);
  const route = stack[stack.length - 1];

  const navigation = useMemo<Navigation>(
    () => ({
      route,
      navigate: (name, params = {}) =>
        setStack((prev) => [...prev, { name, params }]),
      replace: (name, params = {}) =>
        setStack((prev) => [...prev.slice(0, -1), { name, params }]),
      goBack: () =>
        setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev)),
      reset: (name, params = {}) => setStack([{ name, params }]),
    }),
    [route],
  );

  // Tombol back Android mengikuti stack aplikasi.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        navigation.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length, navigation]);

  const Screen = SCREENS[route.name];
  const showTabs = route.name === 'Home' || route.name === 'Profile';
  const dark = DARK_SCREENS.includes(route.name);

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.slate950 : colors.forest700 }]}
      edges={['top']}
    >
      <StatusBar style="light" />
      <View style={styles.body}>
        <Screen
          key={`${route.name}-${stack.length}`}
          navigation={navigation}
          params={route.params}
        />
      </View>
      {showTabs && (
        <SafeAreaView edges={['bottom']} style={styles.tabBarWrap}>
          <View style={styles.tabBar}>
            {(
              [
                { name: 'Home' as const, icon: '🏠', label: 'Home' },
                { name: 'Profile' as const, icon: '👤', label: 'Profile' },
              ]
            ).map((tab) => {
              const active = route.name === tab.name;
              return (
                <Pressable
                  key={tab.name}
                  style={[styles.tab, active && styles.tabActive]}
                  onPress={() => navigation.reset(tab.name)}
                >
                  <Text style={{ fontSize: 18 }}>{tab.icon}</Text>
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                    {tab.label}
                  </Text>
                  {tab.name === 'Profile' && store.unsyncedCount > 0 && (
                    <View style={styles.tabDot} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </SafeAreaView>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <RootNavigator />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  body: { flex: 1 },
  tabBarWrap: { backgroundColor: colors.white },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.slate200,
    paddingHorizontal: 24,
    paddingVertical: 8,
    backgroundColor: colors.white,
  },
  tab: {
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 28,
    paddingVertical: 6,
    borderRadius: 14,
  },
  tabActive: { backgroundColor: colors.forest50 },
  tabLabel: { fontSize: 11, fontWeight: '700', color: colors.slate400 },
  tabLabelActive: { color: colors.forest700 },
  tabDot: {
    position: 'absolute',
    top: 4,
    right: 18,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.amber500,
    borderWidth: 2,
    borderColor: colors.white,
  },
});
