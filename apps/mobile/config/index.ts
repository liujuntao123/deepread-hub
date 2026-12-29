import path from 'node:path';
import { defineConfig, type UserConfigExport } from '@tarojs/cli';
import devConfig from './dev';
import prodConfig from './prod';

export default defineConfig<'webpack5'>(async (merge) => {
  const contentDir = path.resolve(__dirname, '../../../content');

  // Optional build-time read-only Feishu Bitable cloud sync config (injected in APK CI via Secrets).
  // Never commit real AppSecrets into source control.
  const feishuCloudEnv = {
    appId: process.env.FEISHU_READER_APP_ID || '',
    appSecret: process.env.FEISHU_READER_APP_SECRET || '',
    baseToken: process.env.FEISHU_BASE_TOKEN || '',
    booksTableId: process.env.FEISHU_BOOKS_TABLE_ID || '',
    articlesTableId: process.env.FEISHU_ARTICLES_TABLE_ID || '',
    apiBase: process.env.FEISHU_API_BASE || 'https://open.feishu.cn',
  };

  const baseConfig: UserConfigExport<'webpack5'> = {
    projectName: 'deepread-hub-mobile',
    date: '2026-12-28',
    designWidth: 750,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2,
    },
    sourceRoot: 'src',
    outputRoot: 'dist',
    plugins: [],
    defineConstants: {
      __FEISHU_CLOUD_ENV__: JSON.stringify(feishuCloudEnv),
    },
    copy: {
      patterns: [],
      options: {},
    },
    framework: 'react',
    compiler: {
      type: 'webpack5',
      prebundle: {
        enable: false,
      },
    },
    alias: {
      '@': path.resolve(__dirname, '../src'),
      '@content': contentDir,
    },
    cache: {
      enable: false,
    },
    h5: {
      publicPath: './',
      staticDirectory: 'static',
      router: {
        mode: 'hash',
      },
      postcss: {
        autoprefixer: {
          enable: true,
          config: {},
        },
        pxtransform: {
          enable: true,
          config: {},
        },
        cssModules: {
          enable: false,
          config: {
            namingPattern: 'module',
            generateScopedName: '[name]__[local]___[hash:base64:5]',
          },
        },
      },
      webpackChain(chain) {
        chain.module.rule('script').include.add(contentDir);
      },
    },
  };

  if (process.env.NODE_ENV === 'development') {
    return merge({}, baseConfig, devConfig);
  }
  return merge({}, baseConfig, prodConfig);
});
