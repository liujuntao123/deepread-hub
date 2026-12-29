import { View } from '@tarojs/components';
import './SwissIcon.scss';

export type SwissIconName =
  | 'search'
  | 'x'
  | 'sun'
  | 'moon'
  | 'bookmark'
  | 'bookmark-filled'
  | 'type'
  | 'list-tree'
  | 'arrow-up-right'
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-up'
  | 'chevron-down'
  | 'chevron-up'
  | 'chevron-left'
  | 'chevron-right'
  | 'rotate-ccw'
  | 'share'
  | 'layout-grid'
  | 'highlighter'
  | 'copy'
  | 'image'
  | 'check'
  | 'trash'
  | 'cloud'
  | 'refresh';

export type SwissIconSize = 'xs' | 'sm' | 'md' | 'lg';

interface SwissIconProps {
  name: SwissIconName;
  size?: SwissIconSize;
  className?: string;
}

export function SwissIcon({ name, size = 'sm', className = '' }: SwissIconProps) {
  return (
    <View
      className={`swiss-icon swiss-icon--${size} swiss-icon--${name}${className ? ` ${className}` : ''}`}
    />
  );
}
