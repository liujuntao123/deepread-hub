import { useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import { Canvas, Text, View } from '@tarojs/components';
import { isH5Env, shareOrDownloadImageH5 } from '../utils/platform';
import { stripInlineMarkdown, wrapTextByChars } from '../utils/quoteCard';
import { SwissIcon } from './SwissIcon';
import './ShareCardSheet.scss';

export interface ShareCardPayload {
  kind: 'quote' | 'book';
  bookTitle: string;
  author: string;
  sectionLabel: string;
  quoteText: string;
  score?: number;
}

interface ShareCardSheetProps {
  visible: boolean;
  payload: ShareCardPayload | null;
  defaultDark?: boolean;
  onClose: () => void;
}

type PosterStyle = 'paper' | 'ink';

const CANVAS_W = 320;
const CANVAS_H = 440;

function drawPosterToContext(
  ctx: CanvasRenderingContext2D,
  payload: ShareCardPayload,
  cleanQuote: string,
  posterStyle: PosterStyle
) {
  const isInk = posterStyle === 'ink';
  const outerBg = isInk ? '#0B0B0B' : '#EAEAE4';
  const cardBg = isInk ? '#141414' : '#FAF8F4';
  const border = isInk ? '#F4F4F0' : '#0A0A0A';
  const ink = isInk ? '#F4F4F0' : '#0A0A0A';
  const muted = isInk ? '#A1A19A' : '#52524E';
  const rule = isInk ? '#2A2A27' : '#D0D0C8';
  const accent = isInk ? '#FF2A1F' : '#E10600';

  ctx.fillStyle = outerBg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const pad = 16;
  const cardW = CANVAS_W - pad * 2;
  const cardH = CANVAS_H - pad * 2;
  ctx.fillStyle = cardBg;
  ctx.fillRect(pad, pad, cardW, cardH);

  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad + 1, pad + 1, cardW - 2, cardH - 2);

  ctx.fillStyle = accent;
  ctx.fillRect(pad + 20, pad + 22, 10, 10);

  ctx.fillStyle = ink;
  ctx.font = 'bold 13px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('深度解读', pad + 36, pad + 27);

  ctx.fillStyle = muted;
  ctx.font = '10px sans-serif';
  const tagLabel = payload.kind === 'quote' ? '划线摘录' : '30秒阅读决策卡';
  ctx.fillText(tagLabel, pad + 98, pad + 27);

  if (typeof payload.score === 'number') {
    const scoreStr = `${payload.score.toFixed(1)} / 5.0`;
    ctx.fillStyle = accent;
    ctx.font = 'bold 12px monospace';
    const textW = ctx.measureText(scoreStr).width;
    ctx.fillText(scoreStr, pad + cardW - 20 - textW, pad + 27);
  }

  ctx.fillStyle = rule;
  ctx.fillRect(pad + 20, pad + 46, cardW - 40, 1);

  ctx.fillStyle = accent;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textBaseline = 'top';
  ctx.fillText('“', pad + 18, pad + 58);

  const lines = wrapTextByChars(cleanQuote, 15.5, 8);
  ctx.fillStyle = ink;
  ctx.font = '500 15px sans-serif';
  let y = pad + 94;
  const lineH = 25;
  for (let i = 0; i < lines.length; i += 1) {
    ctx.fillText(lines[i], pad + 22, y);
    y += lineH;
  }

  const footerTop = pad + cardH - 92;
  ctx.fillStyle = accent;
  ctx.fillRect(pad + 20, footerTop, 28, 3);

  ctx.fillStyle = ink;
  ctx.font = 'bold 14px sans-serif';
  const titleLines = wrapTextByChars(payload.bookTitle, 17, 1);
  ctx.fillText(titleLines[0] || payload.bookTitle, pad + 20, footerTop + 14);

  ctx.fillStyle = muted;
  ctx.font = '11px sans-serif';
  const metaLines = wrapTextByChars(
    `${payload.author} · ${payload.sectionLabel}`,
    24,
    1
  );
  ctx.fillText(metaLines[0] || payload.author, pad + 20, footerTop + 36);

  ctx.fillStyle = rule;
  ctx.fillRect(pad + 20, pad + cardH - 32, cardW - 40, 1);

  ctx.fillStyle = muted;
  ctx.font = '10px sans-serif';
  ctx.fillText('深度解读 · 30秒阅读决策卡与深度连载', pad + 20, pad + cardH - 20);
}

export function ShareCardSheet({
  visible,
  payload,
  defaultDark = false,
  onClose,
}: ShareCardSheetProps) {
  const [posterStyle, setPosterStyle] = useState<PosterStyle>(
    defaultDark ? 'ink' : 'paper'
  );
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    if (visible) {
      setPosterStyle(defaultDark ? 'ink' : 'paper');
    }
  }, [visible, defaultDark]);

  if (!visible || !payload) return null;

  const cleanQuote = stripInlineMarkdown(payload.quoteText);
  const previewLines = wrapTextByChars(cleanQuote, 16, 7);

  const exportPosterH5DataUrl = (): string => {
    const canvas = document.createElement('canvas');
    const dpr = 2;
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('当前环境不支持 Canvas 2D');
    }
    ctx.scale(dpr, dpr);
    drawPosterToContext(ctx, payload, cleanQuote, posterStyle);
    return canvas.toDataURL('image/png', 1);
  };

  const exportPosterWeappPath = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      const query = Taro.createSelectorQuery();
      query
        .select('#swiss-share-canvas')
        .fields({ node: true, size: true })
        .exec((res) => {
          const item = res && res[0];
          if (!item || !item.node) {
            reject(new Error('Canvas 节点未就绪，请稍后重试'));
            return;
          }

          const canvas = item.node;
          const ctx = canvas.getContext('2d');
          const dpr = 2;
          canvas.width = CANVAS_W * dpr;
          canvas.height = CANVAS_H * dpr;
          ctx.scale(dpr, dpr);
          drawPosterToContext(ctx, payload, cleanQuote, posterStyle);

          Taro.canvasToTempFilePath({
            canvas,
            fileType: 'png',
            quality: 1,
            success: (out) => resolve(out.tempFilePath),
            fail: (err) => reject(err),
          });
        });
    });
  };

  const handleShareCard = async () => {
    if (rendering) return;
    setRendering(true);
    try {
      if (isH5Env()) {
        const dataUrl = exportPosterH5DataUrl();
        await shareOrDownloadImageH5(dataUrl, `deepread-card-${Date.now()}.png`, false);
        return;
      }

      const filePath = await exportPosterWeappPath();
      if (typeof Taro.showShareImageMenu === 'function') {
        await Taro.showShareImageMenu({ path: filePath });
      } else {
        await Taro.previewImage({ urls: [filePath], current: filePath });
      }
    } catch (err) {
      const msg =
        err && (err as { errMsg?: string }).errMsg
          ? String((err as { errMsg?: string }).errMsg)
          : '';
      if (!msg.includes('cancel')) {
        Taro.showToast({ title: '生成卡片失败，请重试', icon: 'none' });
      }
    } finally {
      setRendering(false);
    }
  };

  const handleSaveAlbum = async () => {
    if (rendering) return;
    setRendering(true);
    try {
      if (isH5Env()) {
        const dataUrl = exportPosterH5DataUrl();
        await shareOrDownloadImageH5(dataUrl, `deepread-card-${Date.now()}.png`, true);
        return;
      }

      const filePath = await exportPosterWeappPath();
      await Taro.saveImageToPhotosAlbum({ filePath });
      Taro.showToast({ title: '已保存到手机相册', icon: 'success' });
    } catch (err) {
      const msg =
        err && (err as { errMsg?: string }).errMsg
          ? String((err as { errMsg?: string }).errMsg)
          : '';
      if (msg.includes('auth deny') || msg.includes('authorize')) {
        Taro.showModal({
          title: '需要相册写入权限',
          content: '开启相册权限后即可保存高清金句卡片，或在转发菜单中直接长按保存。',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) {
              Taro.openSetting();
            }
          },
        });
      } else if (!msg.includes('cancel')) {
        Taro.showToast({ title: '保存失败，请重试', icon: 'none' });
      }
    } finally {
      setRendering(false);
    }
  };

  return (
    <View className='sheet-overlay' catchMove>
      <View className='sheet-backdrop' onClick={onClose} />
      <View className='sheet-panel share-card-panel'>
        <View className='sheet-grabber-wrap'>
          <View className='sheet-grabber' />
        </View>
        <View className='sheet-head'>
          <View className='sheet-title-wrap'>
            <Text className='sheet-title'>
              {payload.kind === 'quote' ? '金句摘录卡片' : '书评分享卡片'}
            </Text>
            <Text className='sheet-subtitle'>高清瑞士排版 · 可转发好友或存图分享</Text>
          </View>
          <View className='sheet-close' hoverClass='is-pressed' onClick={onClose}>
            <SwissIcon name='x' size='md' />
          </View>
        </View>

        <View className='poster-stage safe-bottom'>
          <View className={`poster-preview ${posterStyle === 'ink' ? 'is-ink' : ''}`}>
            <View className='poster-card-frame'>
              <View className='poster-top'>
                <View className='poster-brand'>
                  <View className='poster-dot' />
                  <Text className='poster-brand-name'>深度解读</Text>
                  <Text className='poster-tag'>
                    {payload.kind === 'quote' ? '划线摘录' : '30秒决策卡'}
                  </Text>
                </View>
                {typeof payload.score === 'number' ? (
                  <Text className='poster-score font-index'>
                    {payload.score.toFixed(1)} / 5.0
                  </Text>
                ) : null}
              </View>

              <Text className='poster-quote-mark'>“</Text>
              <Text className='poster-quote-body'>{previewLines.join('')}</Text>

              <View className='poster-footer'>
                <View className='poster-accent-line' />
                <Text className='poster-book'>{payload.bookTitle}</Text>
                <Text className='poster-meta'>
                  {payload.author} · {payload.sectionLabel}
                </Text>
              </View>
            </View>
          </View>

          <View className='poster-style-row'>
            <View
              className={`poster-style-chip ${posterStyle === 'paper' ? 'is-active' : ''}`}
              hoverClass='is-pressed'
              onClick={() => setPosterStyle('paper')}
            >
              <Text className='poster-style-text'>米白纸张</Text>
            </View>
            <View
              className={`poster-style-chip ${posterStyle === 'ink' ? 'is-active' : ''}`}
              hoverClass='is-pressed'
              onClick={() => setPosterStyle('ink')}
            >
              <Text className='poster-style-text'>深墨暗调</Text>
            </View>
          </View>

          <View className='poster-actions'>
            <View
              className='poster-btn poster-btn-secondary'
              hoverClass='is-pressed'
              onClick={handleSaveAlbum}
            >
              <SwissIcon name='image' size='sm' />
              <Text className='poster-btn-text'>
                {isH5Env() ? '导出图片' : '保存相册'}
              </Text>
            </View>
            <View
              className='poster-btn poster-btn-primary'
              hoverClass='is-pressed'
              onClick={handleShareCard}
            >
              <SwissIcon name='share' size='sm' />
              <Text className='poster-btn-text'>
                {rendering ? '生成中...' : '转发卡片'}
              </Text>
            </View>
          </View>
        </View>

        {!isH5Env() ? (
          <Canvas
            id='swiss-share-canvas'
            type='2d'
            className='offscreen-share-canvas'
            style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}
          />
        ) : null}
      </View>
    </View>
  );
}
