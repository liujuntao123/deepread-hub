import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.deepreadhub.reader',
  appName: '深度解读',
  webDir: '../miniprogram/dist-h5',
  backgroundColor: '#F4F4F0',
  android: {
    allowMixedContent: false,
    backgroundColor: '#F4F4F0',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#F4F4F0',
    },
  },
};

export default config;
