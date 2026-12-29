import Taro from '@tarojs/taro';
import { Text, View } from '@tarojs/components';
import { isH5Env } from '../utils/platform';
import { SwissIcon } from './SwissIcon';
import './H5NavBar.scss';

interface H5NavBarProps {
  title: string;
  showBack?: boolean;
  showBrandMark?: boolean;
  onBack?: () => void;
}

export function H5NavBar({
  title,
  showBack = false,
  showBrandMark = false,
  onBack,
}: H5NavBarProps) {
  if (!isH5Env()) return null;

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    const pages = Taro.getCurrentPages();
    if (pages.length > 1) {
      Taro.navigateBack();
    } else {
      Taro.reLaunch({ url: '/pages/library/index' });
    }
  };

  return (
    <View className='h5-nav-bar'>
      <View className='h5-nav-inner'>
        {showBack ? (
          <View
            className='h5-nav-back'
            hoverClass='is-pressed'
            onClick={handleBack}
          >
            <SwissIcon name='arrow-left' size='md' />
          </View>
        ) : showBrandMark ? (
          <View className='h5-nav-brand-sq' />
        ) : null}
        <Text className='h5-nav-title'>{title}</Text>
      </View>
    </View>
  );
}
