import { useState } from 'react';
import { Text, View } from '@tarojs/components';
import type { BookDecisionCard } from '@content/reading/types';
import type { MiniFontScale } from '../utils/storage';
import { SwissIcon } from './SwissIcon';
import './DecisionCard.scss';

interface DecisionCardProps {
  decisionCard: BookDecisionCard;
  fontScale: MiniFontScale;
}

export function DecisionCard({ decisionCard, fontScale }: DecisionCardProps) {
  const [selectedDimId, setSelectedDimId] = useState<string | null>(null);
  const [expandAllDims, setExpandAllDims] = useState(false);
  const [adviceTab, setAdviceTab] = useState<'recommended' | 'skip'>('recommended');
  const [boundaryOpen, setBoundaryOpen] = useState(false);

  const scaleClass =
    fontScale === 'large'
      ? 'text-large'
      : fontScale === 'comfortable'
        ? 'text-comfortable'
        : 'text-standard';
  const activeDim =
    selectedDimId !== null
      ? decisionCard.dimensions.find((d) => d.id === selectedDimId) || null
      : null;

  const handleTapDim = (id: string) => {
    if (expandAllDims) {
      setExpandAllDims(false);
      setSelectedDimId(id);
      return;
    }
    setSelectedDimId((prev) => (prev === id ? null : id));
  };

  return (
    <View className='decision-card'>
      {/* 1. Above-the-fold Verdict & Score */}
      <View className='decision-hero'>
        <View className='decision-hero-band'>
          <View className='decision-hero-title-wrap'>
            <View className='hero-accent-sq' />
            <Text className='decision-hero-label'>30 秒阅读决策卡</Text>
          </View>
          <View className='decision-score-wrap'>
            <Text className='decision-score-num font-index'>
              {decisionCard.overallScore.toFixed(1)}
            </Text>
            <Text className='decision-score-max font-index'>/ 5.0</Text>
          </View>
        </View>

        <View className='decision-hero-body'>
          <Text className='decision-verdict' userSelect>
            {decisionCard.oneLineVerdict}
          </Text>
          <Text className={`decision-thesis ${scaleClass}`} userSelect>
            {decisionCard.coreThesis}
          </Text>
        </View>
      </View>

      {/* 2. Compact 2-Column Dimension Score Matrix (Tap to inspect verdict) */}
      <View className='decision-dims-section'>
        <View className='dims-section-head'>
          <Text className='dims-section-title'>维度评分（轻点看评语）</Text>
          <View
            className='dims-expand-btn'
            hoverClass='is-pressed'
            onClick={() => {
              setExpandAllDims((prev) => !prev);
              setSelectedDimId(null);
            }}
          >
            <Text className='dims-expand-text'>
              {expandAllDims ? '收起评语' : '全部评语'}
            </Text>
            <SwissIcon
              name={expandAllDims ? 'chevron-up' : 'chevron-down'}
              size='xs'
            />
          </View>
        </View>

        <View className='dims-grid'>
          {decisionCard.dimensions.map((dim) => {
            const pct = Math.min(100, Math.max(0, (dim.score / 5) * 100));
            const isLow = dim.score < 3.0;
            const isSelected = !expandAllDims && selectedDimId === dim.id;
            return (
              <View
                key={dim.id}
                className={`dim-tile ${isSelected ? 'is-selected' : ''}`}
                hoverClass='is-pressed'
                onClick={() => handleTapDim(dim.id)}
              >
                <View className='dim-head'>
                  <Text className='dim-label'>{dim.label}</Text>
                  <Text
                    className={`dim-score font-index ${isLow ? 'is-low' : ''}`}
                  >
                    {dim.score.toFixed(1)}
                  </Text>
                </View>

                <View className='dim-bar-track'>
                  <View
                    className={`dim-bar-fill ${isLow ? 'is-low' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Single Inspected Dimension Detail */}
        {activeDim ? (
          <View className='dim-detail-drawer'>
            <View className='dim-detail-head'>
              <Text className='dim-detail-title'>
                {activeDim.label} · {activeDim.score.toFixed(1)} / 5.0
              </Text>
              <View
                className='dim-detail-close'
                onClick={() => setSelectedDimId(null)}
              >
                <SwissIcon name='x' size='xs' />
              </View>
            </View>
            <Text className='dim-detail-verdict' userSelect>
              {activeDim.verdict}
            </Text>
          </View>
        ) : null}

        {/* Expanded All Dimensions List */}
        {expandAllDims ? (
          <View className='dims-all-list'>
            {decisionCard.dimensions.map((dim) => (
              <View key={dim.id} className='dims-all-item'>
                <View className='dims-all-head'>
                  <Text className='dims-all-label'>{dim.label}</Text>
                  <Text
                    className={`dims-all-score font-index ${dim.score < 3.0 ? 'is-low' : ''}`}
                  >
                    {dim.score.toFixed(1)}
                  </Text>
                </View>
                <Text className='dims-all-verdict' userSelect>
                  {dim.verdict}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {/* 3. Segmented Purchase Advice (No vertical double-list sprawl) */}
      <View className='decision-advice'>
        <View className='advice-tabs'>
          <View
            className={`advice-tab ${adviceTab === 'recommended' ? 'is-active' : ''}`}
            hoverClass='is-pressed'
            onClick={() => setAdviceTab('recommended')}
          >
            <Text className='advice-tab-text'>
              值得买原书 ({decisionCard.buyAdvice.recommendedFor.length})
            </Text>
          </View>
          <View
            className={`advice-tab ${adviceTab === 'skip' ? 'is-active is-accent-tab' : ''}`}
            hoverClass='is-pressed'
            onClick={() => setAdviceTab('skip')}
          >
            <Text className='advice-tab-text'>
              不必硬啃 ({decisionCard.buyAdvice.notRecommendedFor.length})
            </Text>
          </View>
        </View>

        <View className='advice-panel'>
          {adviceTab === 'recommended' ? (
            <View className='advice-list'>
              {decisionCard.buyAdvice.recommendedFor.map((item, idx) => (
                <View key={idx} className='advice-item'>
                  <View className='advice-dot' />
                  <Text className={`advice-text ${scaleClass}`} userSelect>
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View className='advice-list'>
              {decisionCard.buyAdvice.notRecommendedFor.map((item, idx) => (
                <View key={idx} className='advice-item'>
                  <View className='advice-dot is-accent' />
                  <Text className={`advice-text ${scaleClass}`} userSelect>
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* 4. Concise Skip-Reading Guide */}
      <View className='decision-skip'>
        <Text className='skip-title'>原书跳读路线</Text>
        <Text className={`skip-body ${scaleClass}`} userSelect>
          {decisionCard.buyAdvice.skipReadingGuide}
        </Text>
      </View>

      {/* 5. Collapsible Epistemic Boundary Accordion */}
      <View className='decision-boundary'>
        <View
          className='boundary-toggle'
          hoverClass='is-pressed'
          onClick={() => setBoundaryOpen((prev) => !prev)}
        >
          <Text className='boundary-toggle-label'>本书框架的能力边界</Text>
          <View className='boundary-toggle-arrow'>
            <Text className='boundary-toggle-state font-index'>
              {boundaryOpen ? '收起' : '展开'}
            </Text>
            <SwissIcon
              name={boundaryOpen ? 'chevron-up' : 'chevron-down'}
              size='xs'
            />
          </View>
        </View>

        {boundaryOpen ? (
          <View className='boundary-content'>
            <View className='boundary-group boundary-group-top'>
              <Text className='boundary-group-title'>能看透什么</Text>
              <View className='boundary-list'>
                {decisionCard.boundarySummary.canDeliver.map((item, idx) => (
                  <View key={idx} className='boundary-item'>
                    <Text className='boundary-sign font-index'>+</Text>
                    <Text className='boundary-text' userSelect>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View className='boundary-group'>
              <Text className='boundary-group-title is-accent'>不能替代什么</Text>
              <View className='boundary-list'>
                {decisionCard.boundarySummary.cannotGuarantee.map((item, idx) => (
                  <View key={idx} className='boundary-item'>
                    <Text className='boundary-sign is-accent font-index'>−</Text>
                    <Text className='boundary-text' userSelect>
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
