/** Definisi rute aplikasi — navigasi stack ringan tanpa library eksternal. */

export type RouteName =
  | 'SplashScreen'
  | 'SignIn'
  | 'SyncLoading'
  | 'Home'
  | 'Search'
  | 'Petak'
  | 'ListData'
  | 'TanamanForm'
  | 'CameraPicture'
  | 'CameraBarcode'
  | 'DetailTanaman'
  | 'Profile'
  | 'SyncData'
  | 'ExportTanaman';

export interface RouteParams {
  blockId?: number;
  petakId?: number;
  tanamanId?: number;
  syncTab?: 'unsynced' | 'history';
}

export interface Route {
  name: RouteName;
  params: RouteParams;
}

export interface Navigation {
  route: Route;
  navigate: (name: RouteName, params?: RouteParams) => void;
  /** Ganti rute teratas (mis. setelah capture kamera kembali ke form). */
  replace: (name: RouteName, params?: RouteParams) => void;
  goBack: () => void;
  /** Reset stack ke satu rute (mis. setelah login / sign out). */
  reset: (name: RouteName, params?: RouteParams) => void;
}

export interface ScreenProps {
  navigation: Navigation;
  params: RouteParams;
}
