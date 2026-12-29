import { Text, View } from '@tarojs/components';
import type { ArticleBlock, ColumnArticle } from '@content/reading/types';
import { tokenizeInlineRichText } from '../utils/richtext';
import type { MiniFontScale } from '../utils/storage';
import { SwissIcon } from './SwissIcon';
import './ColumnReader.scss';

export interface SelectedParagraphTarget {
  blockIndex: number;
  text: string;
}

interface ColumnReaderProps {
  article: ColumnArticle;
  totalArticles: number;
  fontScale: MiniFontScale;
  highlightedIndexes: number[];
  selectedBlockIndex: number | null;
  showHighlightTip: boolean;
  onDismissTip: () => void;
  onTapBlock: (target: SelectedParagraphTarget) => void;
}

function RichInlineText({ text, className }: { text: string; className: string }) {
  const tokens = tokenizeInlineRichText(text);
  return (
    <Text className={className} userSelect>
      {tokens.map((token, idx) => {
        if (token.kind === 'bold') {
          return (
            <Text key={idx} className='inline-bold'>
              {token.value}
            </Text>
          );
        }
        if (token.kind === 'code') {
          return (
            <Text key={idx} className='inline-code font-index'>
              {token.value}
            </Text>
          );
        }
        return <Text key={idx}>{token.value}</Text>;
      })}
    </Text>
  );
}

export function ColumnReader({
  article,
  totalArticles,
  fontScale,
  highlightedIndexes,
  selectedBlockIndex,
  showHighlightTip,
  onDismissTip,
  onTapBlock,
}: ColumnReaderProps) {
  const scaleClass =
    fontScale === 'large'
      ? 'body-large'
      : fontScale === 'comfortable'
        ? 'body-comfortable'
        : 'body-standard';

  const renderBlock = (block: ArticleBlock, index: number) => {
    const isHighlighted = highlightedIndexes.includes(index);
    const isSelected = selectedBlockIndex === index;

    if (block.type === 'quote') {
      return (
        <View
          id={`block-${index}`}
          key={index}
          className={`reader-quote ${isHighlighted ? 'is-highlighted' : ''} ${isSelected ? 'is-selected' : ''}`}
          hoverClass='is-pressed'
          onClick={() => onTapBlock({ blockIndex: index, text: block.text })}
        >
          <RichInlineText text={block.text} className={`quote-body ${scaleClass}`} />
          <View className='quote-foot'>
            {block.attribution ? (
              <Text className='quote-attr font-index' userSelect>
                — {block.attribution}
              </Text>
            ) : (
              <Text className='quote-attr' />
            )}
            {isHighlighted ? (
              <View className='highlight-pill'>
                <SwissIcon name='highlighter' size='xs' />
                <Text className='highlight-pill-text'>已划线</Text>
              </View>
            ) : null}
          </View>
        </View>
      );
    }

    if (block.type === 'list') {
      return (
        <View id={`block-${index}`} key={index} className='reader-list'>
          {block.items.map((item, itemIdx) => (
            <View key={itemIdx} className='reader-list-item'>
              <View className='reader-list-bullet' />
              <View className='reader-list-content'>
                <RichInlineText text={item} className={`reader-paragraph ${scaleClass}`} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    return (
      <View
        id={`block-${index}`}
        key={index}
        className={`reader-paragraph-wrap ${isHighlighted ? 'is-highlighted' : ''} ${isSelected ? 'is-selected' : ''}`}
        onClick={() => onTapBlock({ blockIndex: index, text: block.text })}
      >
        <RichInlineText text={block.text} className={`reader-paragraph ${scaleClass}`} />
        {isHighlighted ? (
          <View className='highlight-inline-tag'>
            <SwissIcon name='highlighter' size='xs' />
            <Text className='highlight-pill-text'>已划线</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View className='column-reader'>
      <View className='column-header'>
        <View className='column-meta-row'>
          <View className='column-meta-left'>
            <Text className='column-index font-index'>
              {article.indexLabel} / {String(totalArticles).padStart(2, '0')}
            </Text>
            <Text className='column-source'>{article.sourceRange}</Text>
          </View>
          <Text className='column-duration font-index'>
            约 {article.readingMinutes} 分钟
          </Text>
        </View>

        <Text className='column-title' userSelect>
          {article.title}
        </Text>

        {article.leadSummary ? (
          <View className='column-lead'>
            <Text className='column-lead-text' userSelect>
              {article.leadSummary}
            </Text>
          </View>
        ) : null}
      </View>

      {showHighlightTip ? (
        <View className='reader-tip-bar'>
          <View className='reader-tip-left'>
            <SwissIcon name='highlighter' size='xs' />
            <Text className='reader-tip-text'>
              轻点任意段落可快速划线、复制或生成金句卡片
            </Text>
          </View>
          <View
            className='reader-tip-close'
            hoverClass='is-pressed'
            onClick={onDismissTip}
          >
            <SwissIcon name='x' size='xs' />
          </View>
        </View>
      ) : null}

      <View className='column-body'>
        {article.blocks.map((block, idx) => renderBlock(block, idx))}
      </View>
    </View>
  );
}
