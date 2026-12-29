import type { PropsWithChildren } from 'react';
import { useLaunch } from '@tarojs/taro';
import { setupAndroidBackButton } from './utils/platform';
import './app.scss';

export default function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    setupAndroidBackButton();
  });

  return children;
}
