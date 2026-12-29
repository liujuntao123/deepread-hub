import type { PropsWithChildren } from 'react';
import { useLaunch } from '@tarojs/taro';
import { maybeAutoSyncCloudBooks } from './data/books';
import { setupAndroidBackButton } from './utils/platform';
import './app.scss';

export default function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    setupAndroidBackButton();
    maybeAutoSyncCloudBooks();
  });

  return children;
}
