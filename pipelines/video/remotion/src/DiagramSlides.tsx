import React from 'react';
import type {
  DiagramAccentTone,
  DiagramSpec,
  DiagramSurfaceKind,
  VideoSceneLayout,
  VisualModelKind,
} from '../../types';

const FONT_SERIF =
  '"DeepReadSerif", "Noto Serif CJK SC", "Source Han Serif SC", "Songti SC", Georgia, serif';
const FONT_SANS =
  '"DeepReadSans", "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", sans-serif';
const FONT_MONO = '"DejaVu Sans Mono", "Ubuntu Mono", monospace';

interface TonePalette {
  main: string;
  deep: string;
  softBg: string;
  tintBg: string;
  border: string;
  badgeBg: string;
  badgeText: string;
}

const TONE_MAP: Record<DiagramAccentTone, TonePalette> = {
  crimson: {
    main: '#E11D48',
    deep: '#9F1239',
    softBg: '#FFF1F2',
    tintBg: '#FFE4E6',
    border: '#FDA4AF',
    badgeBg: '#FFE4E6',
    badgeText: '#BE123C',
  },
  cobalt: {
    main: '#2563EB',
    deep: '#1E40AF',
    softBg: '#EFF6FF',
    tintBg: '#DBEAFE',
    border: '#93C5FD',
    badgeBg: '#DBEAFE',
    badgeText: '#1D4ED8',
  },
  amber: {
    main: '#D97706',
    deep: '#92400E',
    softBg: '#FFFBEB',
    tintBg: '#FEF3C7',
    border: '#FCD34D',
    badgeBg: '#FEF3C7',
    badgeText: '#B45309',
  },
  forest: {
    main: '#15803D',
    deep: '#14532D',
    softBg: '#F0FDF4',
    tintBg: '#DCFCE7',
    border: '#86EFAC',
    badgeBg: '#DCFCE7',
    badgeText: '#166534',
  },
  slate: {
    main: '#475569',
    deep: '#1E293B',
    softBg: '#F8FAFC',
    tintBg: '#E2E8F0',
    border: '#CBD5E1',
    badgeBg: '#E2E8F0',
    badgeText: '#334155',
  },
};

const SURFACE_BG: Record<DiagramSurfaceKind, string> = {
  paper: '#FFFFFF',
  ivory: '#FAF7F0',
  mist: '#F6F8FB',
};

function getTone(tone?: DiagramAccentTone): TonePalette {
  return TONE_MAP[tone ?? 'cobalt'];
}

export interface DiagramSlideProps {
  layout: VideoSceneLayout;
  diagram: DiagramSpec;
  chapterTag: string;
  slideNumLabel: string;
}

const SketchUnderline: React.FC<{ width?: number; color?: string }> = ({
  width = 240,
  color = '#E11D48',
}) => (
  <svg width={width} height="12" viewBox={`0 0 ${width} 12`} fill="none" style={{ display: 'block' }}>
    <path
      d={`M3 8 C ${Math.round(width * 0.28)} 3, ${Math.round(width * 0.68)} 11, ${width - 3} 5`}
      stroke={color}
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

const TakeawayBanner: React.FC<{ text: string; tone?: DiagramAccentTone }> = ({
  text,
  tone = 'crimson',
}) => {
  const palette = getTone(tone);
  return (
    <div
      style={{
        marginTop: 18,
        padding: '15px 26px',
        borderRadius: 14,
        backgroundColor: '#18181B',
        color: '#FAFAF9',
        borderLeft: `8px solid ${palette.main}`,
        boxShadow: '0 8px 22px rgba(24, 24, 27, 0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
      }}
    >
      <span
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: '#18181B',
          backgroundColor: '#FEF08A',
          padding: '4px 13px',
          borderRadius: 999,
          flexShrink: 0,
          letterSpacing: '0.06em',
        }}
      >
        核心洞察
      </span>
      <span
        style={{
          fontSize: 23,
          fontWeight: 600,
          color: '#FAFAF9',
          lineHeight: 1.4,
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const DiagramSlide: React.FC<DiagramSlideProps> = ({
  layout,
  diagram,
  chapterTag,
  slideNumLabel,
}) => {
  const surfaceKind: DiagramSurfaceKind =
    diagram.surface ?? (layout === 'diagram-quote' ? 'ivory' : 'paper');
  const bg = SURFACE_BG[surfaceKind];
  const isFullBleedQuote = layout === 'diagram-quote';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: bg,
        color: '#18181B',
        fontFamily: FONT_SANS,
        position: 'relative',
        boxSizing: 'border-box',
        padding: isFullBleedQuote ? '0' : '64px 68px 134px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural paper grid & top hairline */}
      {!isFullBleedQuote ? (
        <svg
          width="1920"
          height="1080"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: 0.42,
          }}
        >
          <defs>
            <pattern id="editorial-grid-v2" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.1" fill="#D6D3D1" />
            </pattern>
          </defs>
          <rect width="1920" height="946" fill="url(#editorial-grid-v2)" />
          <line x1="44" y1="54" x2="1876" y2="54" stroke="#E7E5E4" strokeWidth="1.5" />
        </svg>
      ) : null}

      {/* Consistent Editorial Corner Meta (matches AI illustration slides) */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          left: isFullBleedQuote ? 316 : 44,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          zIndex: 10,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: '#E11D48',
            display: 'inline-block',
          }}
        />
        <span
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: '#57534E',
            letterSpacing: '0.05em',
          }}
        >
          {chapterTag}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 20,
          right: 44,
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 600,
          color: '#A8A29E',
          letterSpacing: '0.08em',
          zIndex: 10,
        }}
      >
        {slideNumLabel}
      </div>

      {/* Editorial Header Area */}
      {!isFullBleedQuote ? (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 28,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              {diagram.kicker ? (
                <span
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: '#18181B',
                    padding: '4px 14px',
                    borderRadius: 6,
                    letterSpacing: '0.06em',
                  }}
                >
                  {diagram.kicker}
                </span>
              ) : null}
              {diagram.subtitle ? (
                <span
                  style={{
                    fontSize: 21,
                    fontWeight: 500,
                    color: '#57534E',
                  }}
                >
                  {diagram.subtitle}
                </span>
              ) : null}
            </div>

            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 46,
                fontWeight: 700,
                lineHeight: 1.2,
                color: '#18181B',
                letterSpacing: '0.015em',
                marginBottom: 6,
              }}
            >
              {diagram.title}
            </div>
            <SketchUnderline width={240} color="#E11D48" />
          </div>

          {diagram.marginNote ? (
            <div
              style={{
                maxWidth: 420,
                padding: '10px 16px',
                borderRadius: 10,
                backgroundColor: '#FEF9C3',
                border: '1.5px solid #FDE047',
                fontSize: 18,
                lineHeight: 1.45,
                color: '#713F12',
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {diagram.marginNote}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Main Diagram Body */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          minHeight: 0,
        }}
      >
        {layout === 'diagram-comparison' && diagram.comparison ? (
          <ComparisonDiagram spec={diagram.comparison} />
        ) : layout === 'diagram-flow' && diagram.flow ? (
          <FlowDiagram spec={diagram.flow} />
        ) : layout === 'diagram-mindmap' && diagram.mindmap ? (
          <MindmapDiagram spec={diagram.mindmap} />
        ) : layout === 'diagram-matrix' && diagram.matrix ? (
          <MatrixDiagram spec={diagram.matrix} />
        ) : layout === 'diagram-timeline' && diagram.timeline ? (
          <TimelineDiagram spec={diagram.timeline} />
        ) : layout === 'diagram-data' && diagram.data ? (
          <DataDiagram spec={diagram.data} />
        ) : layout === 'diagram-split' && diagram.split ? (
          <SplitDiagram spec={diagram.split} />
        ) : layout === 'diagram-visual' && diagram.visual ? (
          <VisualModelDiagram spec={diagram.visual} />
        ) : layout === 'diagram-quote' && diagram.quote ? (
          <QuoteDiagram kicker={diagram.kicker} title={diagram.title} spec={diagram.quote} />
        ) : null}

        {diagram.takeaway && !isFullBleedQuote ? <TakeawayBanner text={diagram.takeaway} /> : null}
      </div>
    </div>
  );
};

/* ==================== 1. DIMENSION-ALIGNED EDITORIAL COMPARISON ==================== */
const ComparisonDiagram: React.FC<{ spec: NonNullable<DiagramSpec['comparison']> }> = ({
  spec,
}) => {
  const leftP = getTone(spec.left.tone);
  const rightP = getTone(spec.right.tone);
  const rowCount = Math.max(spec.left.points.length, spec.right.points.length);
  const hasDimensions = Array.isArray(spec.dimensions) && spec.dimensions.length > 0;

  if (hasDimensions) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          gap: 14,
          justifyContent: 'center',
        }}
      >
        {/* Top Column Headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 164px 1fr',
            gap: 16,
            alignItems: 'stretch',
          }}
        >
          <div
            style={{
              backgroundColor: leftP.softBg,
              border: `2px solid ${leftP.border}`,
              borderTop: `7px solid ${leftP.main}`,
              borderRadius: 14,
              padding: '18px 26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: leftP.badgeText, marginBottom: 4 }}>
                {spec.left.badge}
                {spec.left.subtitle ? ` · ${spec.left.subtitle}` : ''}
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: '#18181B' }}>
                {spec.left.title}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                backgroundColor: '#18181B',
                color: '#FEF08A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: FONT_SERIF,
                fontSize: 22,
                fontWeight: 700,
                boxShadow: '0 6px 16px rgba(24,24,27,0.16)',
              }}
            >
              {spec.centerBadge ?? '对照'}
            </div>
          </div>

          <div
            style={{
              backgroundColor: rightP.softBg,
              border: `2px solid ${rightP.border}`,
              borderTop: `7px solid ${rightP.main}`,
              borderRadius: 14,
              padding: '18px 26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: rightP.badgeText, marginBottom: 4 }}>
                {spec.right.badge}
                {spec.right.subtitle ? ` · ${spec.right.subtitle}` : ''}
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 32, fontWeight: 700, color: '#18181B' }}>
                {spec.right.title}
              </div>
            </div>
          </div>
        </div>

        {/* Row-by-Row Aligned Comparison Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
          {Array.from({ length: rowCount }, (_, idx) => {
            const dimLabel = spec.dimensions?.[idx] ?? `维度 ${idx + 1}`;
            return (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 164px 1fr',
                  gap: 16,
                  alignItems: 'stretch',
                }}
              >
                <div
                  style={{
                    backgroundColor: idx % 2 === 0 ? '#FAF8F4' : '#FFFFFF',
                    border: '1.5px solid #E7E5E4',
                    borderLeft: `5px solid ${leftP.main}`,
                    borderRadius: 12,
                    padding: '15px 22px',
                    fontSize: 22,
                    lineHeight: 1.45,
                    color: '#292524',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {spec.left.points[idx] ?? ''}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#F5F2EB',
                    border: '1.5px solid #D6D3D1',
                    borderRadius: 10,
                    fontSize: 19,
                    fontWeight: 700,
                    color: '#44403C',
                    textAlign: 'center',
                    padding: '0 10px',
                  }}
                >
                  {dimLabel}
                </div>

                <div
                  style={{
                    backgroundColor: idx % 2 === 0 ? '#FAF8F4' : '#FFFFFF',
                    border: '1.5px solid #E7E5E4',
                    borderRight: `5px solid ${rightP.main}`,
                    borderRadius: 12,
                    padding: '15px 22px',
                    fontSize: 22,
                    lineHeight: 1.45,
                    color: '#292524',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {spec.right.points[idx] ?? ''}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Dual Verdicts */}
        {spec.left.verdict || spec.right.verdict ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 164px 1fr',
              gap: 16,
              marginTop: 4,
            }}
          >
            <div
              style={{
                padding: '13px 22px',
                borderRadius: 12,
                backgroundColor: leftP.main,
                color: '#FFFFFF',
                fontSize: 21,
                fontWeight: 700,
              }}
            >
              {spec.left.verdict ?? ''}
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 17,
                fontWeight: 700,
                color: '#78716C',
              }}
            >
              结论落点
            </div>
            <div
              style={{
                padding: '13px 22px',
                borderRadius: 12,
                backgroundColor: rightP.main,
                color: '#FFFFFF',
                fontSize: 21,
                fontWeight: 700,
              }}
            >
              {spec.right.verdict ?? ''}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // Fallback Rich Dual Panel Comparison (when dimensions omitted)
  const renderCol = (col: NonNullable<DiagramSpec['comparison']>['left']) => {
    const p = getTone(col.tone);
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: '#FAF8F4',
          border: '2px solid #E7E5E4',
          borderTop: `9px solid ${p.main}`,
          borderRadius: 18,
          boxShadow: '0 10px 28px rgba(24, 24, 27, 0.06)',
          padding: '28px 34px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span
              style={{
                backgroundColor: p.badgeBg,
                color: p.badgeText,
                fontSize: 17,
                fontWeight: 700,
                padding: '5px 14px',
                borderRadius: 999,
              }}
            >
              {col.badge}
            </span>
            {col.subtitle ? (
              <span style={{ fontSize: 19, color: '#78716C', fontWeight: 500 }}>
                {col.subtitle}
              </span>
            ) : null}
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 34,
              fontWeight: 700,
              color: '#18181B',
              marginBottom: 22,
            }}
          >
            {col.title}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {col.points.map((pt, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                  fontSize: 23,
                  lineHeight: 1.48,
                  color: '#292524',
                  padding: '12px 16px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: 10,
                  border: '1px solid #E7E5E4',
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    backgroundColor: p.main,
                    color: '#FFFFFF',
                    fontFamily: FONT_MONO,
                    fontSize: 14,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 3,
                  }}
                >
                  {idx + 1}
                </span>
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
        {col.verdict ? (
          <div
            style={{
              marginTop: 20,
              padding: '14px 20px',
              borderRadius: 12,
              backgroundColor: p.main,
              color: '#FFFFFF',
              fontSize: 21,
              fontWeight: 700,
            }}
          >
            {col.verdict}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 22, flex: 1, minHeight: 0 }}>
      {renderCol(spec.left)}
      <div style={{ width: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            backgroundColor: '#18181B',
            color: '#FEF08A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_SERIF,
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          {spec.centerBadge ?? 'VS'}
        </div>
      </div>
      {renderCol(spec.right)}
    </div>
  );
};

/* ==================== 2. STEPPED / HORIZONTAL RICH FLOWCHART ==================== */
const FlowDiagram: React.FC<{ spec: NonNullable<DiagramSpec['flow']> }> = ({ spec }) => {
  const count = spec.nodes.length;
  const isStepped = spec.variant === 'stepped';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        flex: 1,
        gap: 18,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: 12,
          paddingTop: isStepped ? 12 : 0,
          paddingBottom: isStepped ? 12 : 0,
        }}
      >
        {spec.nodes.map((node, idx) => {
          const isLast = idx === count - 1;
          const p = getTone(node.tone ?? (isLast ? 'crimson' : 'cobalt'));
          const stepShift = isStepped ? (count - 1 - idx) * 24 : 0;

          return (
            <React.Fragment key={idx}>
              <div
                style={{
                  flex: 1,
                  marginTop: stepShift,
                  marginBottom: isStepped ? idx * 24 : 0,
                  backgroundColor: isLast ? '#18181B' : '#FAF8F4',
                  color: isLast ? '#FAFAF9' : '#18181B',
                  border: isLast ? `2.5px solid ${p.main}` : '2px solid #E7E5E4',
                  borderTop: `8px solid ${p.main}`,
                  borderRadius: 18,
                  boxShadow: isLast
                    ? '0 14px 32px rgba(225, 29, 72, 0.16)'
                    : '0 8px 22px rgba(24, 24, 27, 0.06)',
                  padding: '26px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <span
                      style={{
                        padding: '5px 13px',
                        borderRadius: 8,
                        backgroundColor: p.main,
                        color: '#FFFFFF',
                        fontFamily: FONT_MONO,
                        fontSize: 17,
                        fontWeight: 700,
                      }}
                    >
                      STEP {node.step}
                    </span>
                    <div
                      style={{
                        height: 2,
                        flex: 1,
                        backgroundColor: isLast ? 'rgba(255,255,255,0.18)' : p.border,
                      }}
                    />
                  </div>

                  <div
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: count >= 4 ? 29 : 33,
                      fontWeight: 700,
                      color: isLast ? '#FEF08A' : '#18181B',
                      lineHeight: 1.28,
                      marginBottom: 14,
                    }}
                  >
                    {node.title}
                  </div>

                  <div
                    style={{
                      fontSize: count >= 4 ? 20 : 23,
                      lineHeight: 1.56,
                      color: isLast ? '#E7E5E4' : '#44403C',
                    }}
                  >
                    {node.detail}
                  </div>
                </div>

                {node.example ? (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: 10,
                      backgroundColor: isLast ? 'rgba(255,255,255,0.08)' : p.softBg,
                      border: isLast ? '1px solid rgba(255,255,255,0.16)' : `1px solid ${p.border}`,
                      fontSize: 18,
                      fontWeight: 600,
                      color: isLast ? '#FDA4AF' : p.badgeText,
                      lineHeight: 1.4,
                    }}
                  >
                    {node.example}
                  </div>
                ) : null}
              </div>

              {idx < count - 1 ? (
                <div
                  style={{
                    width: 68,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    flexShrink: 0,
                  }}
                >
                  {node.arrowLabel ? (
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: '#BE123C',
                        backgroundColor: '#FFE4E6',
                        padding: '3px 8px',
                        borderRadius: 6,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {node.arrowLabel}
                    </span>
                  ) : null}
                  <svg width="56" height="32" viewBox="0 0 56 32" fill="none">
                    <path
                      d="M4 16 C 18 12, 32 20, 48 16"
                      stroke="#E11D48"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M39 7 L 50 16 L 39 25"
                      stroke="#E11D48"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      {spec.footnote ? (
        <div style={{ fontSize: 20, color: '#57534E', textAlign: 'center', fontWeight: 500 }}>
          {spec.footnote}
        </div>
      ) : null}
    </div>
  );
};

/* ==================== 3. ELEVATED RADIAL MINDMAP ==================== */
const MindmapDiagram: React.FC<{ spec: NonNullable<DiagramSpec['mindmap']> }> = ({ spec }) => {
  const branches = spec.branches;
  const leftCount = Math.ceil(branches.length / 2);
  const leftBranches = branches.slice(0, leftCount);
  const rightBranches = branches.slice(leftCount);

  const renderBranchCard = (
    b: NonNullable<DiagramSpec['mindmap']>['branches'][number],
    idx: number
  ) => {
    const p = getTone(b.tone);
    return (
      <div
        key={idx}
        style={{
          backgroundColor: '#FAF8F4',
          border: '2px solid #E7E5E4',
          borderLeft: `8px solid ${p.main}`,
          borderRadius: 16,
          boxShadow: '0 8px 20px rgba(24, 24, 27, 0.06)',
          padding: '20px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 28,
              fontWeight: 700,
              color: '#18181B',
            }}
          >
            {b.label}
          </span>
          {b.tag ? (
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                backgroundColor: p.badgeBg,
                color: p.badgeText,
                padding: '4px 12px',
                borderRadius: 999,
                flexShrink: 0,
              }}
            >
              {b.tag}
            </span>
          ) : null}
        </div>
        <div style={{ fontSize: 20, lineHeight: 1.5, color: '#44403C' }}>{b.detail}</div>
        {b.example ? (
          <div
            style={{
              fontSize: 17,
              fontWeight: 600,
              color: p.badgeText,
              backgroundColor: p.softBg,
              padding: '6px 12px',
              borderRadius: 8,
            }}
          >
            {b.example}
          </div>
        ) : null}
      </div>
    );
  };

  const yPositions = (n: number) => {
    if (n === 1) return [270];
    if (n === 2) return [158, 382];
    if (n === 3) return [96, 270, 444];
    return Array.from({ length: n }, (_, i) => Math.round(((i + 0.5) / n) * 540));
  };

  const leftYs = yPositions(leftBranches.length);
  const rightYs = yPositions(rightBranches.length);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 94px 340px 94px 1fr',
        alignItems: 'center',
        flex: 1,
        minHeight: 0,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {leftBranches.map((b, i) => renderBranchCard(b, i))}
      </div>

      <svg width="94" height="540" viewBox="0 0 94 540" fill="none">
        {leftYs.map((y, idx) => {
          const p = getTone(leftBranches[idx]?.tone);
          return (
            <g key={idx}>
              <path
                d={`M 92 270 C 46 270, 46 ${y}, 6 ${y}`}
                stroke={p.main}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="8" cy={y} r="6.5" fill={p.main} stroke="#FFFFFF" strokeWidth="2" />
            </g>
          );
        })}
      </svg>

      {/* Center Multi-Ring Editorial Hub */}
      <div
        style={{
          position: 'relative',
          backgroundColor: '#18181B',
          color: '#FFFFFF',
          borderRadius: 28,
          padding: '38px 30px',
          textAlign: 'center',
          boxShadow: '0 16px 36px rgba(24, 24, 27, 0.22), 0 0 0 6px #FFE4E6',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 36,
            fontWeight: 700,
            lineHeight: 1.28,
            color: '#FEF08A',
          }}
        >
          {spec.centerTitle}
        </div>
        <div style={{ width: 64, height: 3, backgroundColor: '#E11D48', borderRadius: 2 }} />
        {spec.centerSubtitle ? (
          <div style={{ fontSize: 20, color: '#E7E5E4', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
            {spec.centerSubtitle}
          </div>
        ) : null}
      </div>

      <svg width="94" height="540" viewBox="0 0 94 540" fill="none">
        {rightYs.map((y, idx) => {
          const p = getTone(rightBranches[idx]?.tone);
          return (
            <g key={idx}>
              <path
                d={`M 2 270 C 48 270, 48 ${y}, 88 ${y}`}
                stroke={p.main}
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <circle cx="86" cy={y} r="6.5" fill={p.main} stroke="#FFFFFF" strokeWidth="2" />
            </g>
          );
        })}
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        {rightBranches.map((b, i) => renderBranchCard(b, i + leftCount))}
      </div>
    </div>
  );
};

/* ==================== 4. FLEXIBLE MATRIX & BENTO CARDS ==================== */
const MatrixDiagram: React.FC<{ spec: NonNullable<DiagramSpec['matrix']> }> = ({ spec }) => {
  if (spec.variant === 'bento' && spec.cards.length >= 3) {
    const [hero, ...rest] = spec.cards;
    const heroP = getTone(hero.tone);
    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '480px 1fr',
          gap: 24,
          flex: 1,
          alignItems: 'stretch',
        }}
      >
        {/* Dark-Ink Hero Column */}
        <div
          style={{
            backgroundColor: '#18181B',
            color: '#FAFAF9',
            borderRadius: 20,
            borderTop: `10px solid ${heroP.main}`,
            boxShadow: '0 14px 32px rgba(24, 24, 27, 0.16)',
            padding: '34px 34px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              right: 20,
              bottom: 112,
              fontFamily: FONT_SERIF,
              fontSize: 136,
              fontWeight: 700,
              lineHeight: 1,
              color: 'rgba(255,255,255,0.06)',
            }}
          >
            {hero.indexLabel}
          </div>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <span
                style={{
                  backgroundColor: heroP.main,
                  color: '#FFFFFF',
                  padding: '5px 14px',
                  borderRadius: 8,
                  fontFamily: FONT_MONO,
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                {hero.indexLabel}
              </span>
              {hero.badge ? (
                <span
                  style={{
                    backgroundColor: 'rgba(254, 240, 138, 0.18)',
                    color: '#FEF08A',
                    padding: '5px 14px',
                    borderRadius: 999,
                    fontSize: 16,
                    fontWeight: 700,
                  }}
                >
                  {hero.badge}
                </span>
              ) : null}
            </div>
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 38,
                fontWeight: 700,
                color: '#FEF08A',
                lineHeight: 1.28,
                marginBottom: 20,
              }}
            >
              {hero.title}
            </div>
            <div style={{ fontSize: 23, lineHeight: 1.6, color: '#E7E5E4' }}>{hero.detail}</div>
          </div>

          {hero.example ? (
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '14px 18px',
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.08)',
                borderLeft: `4px solid ${heroP.main}`,
                fontSize: 19,
                color: '#F5F5F4',
                lineHeight: 1.45,
              }}
            >
              {hero.example}
            </div>
          ) : null}
        </div>

        {/* Right Stacked Warm Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'space-between' }}>
          {rest.map((card, idx) => {
            const p = getTone(card.tone);
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: '#FAF8F4',
                  border: '2px solid #E7E5E4',
                  borderLeft: `9px solid ${p.main}`,
                  borderRadius: 16,
                  boxShadow: '0 6px 18px rgba(24, 24, 27, 0.05)',
                  padding: '20px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 16,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      backgroundColor: p.main,
                      padding: '3px 10px',
                      borderRadius: 6,
                    }}
                  >
                    {card.indexLabel}
                  </span>
                  <span
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 28,
                      fontWeight: 700,
                      color: '#18181B',
                    }}
                  >
                    {card.title}
                  </span>
                  {card.badge ? (
                    <span
                      style={{
                        marginLeft: 'auto',
                        fontSize: 15,
                        fontWeight: 700,
                        color: p.badgeText,
                        backgroundColor: p.badgeBg,
                        padding: '3px 12px',
                        borderRadius: 999,
                      }}
                    >
                      {card.badge}
                    </span>
                  ) : null}
                </div>
                <div style={{ fontSize: 21, lineHeight: 1.5, color: '#44403C' }}>{card.detail}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const cols = spec.columns ?? (spec.cards.length === 3 ? 3 : 2);
  const isSingleRowThree = cols === 3 && spec.cards.length === 3;
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gap: 24,
        flex: 1,
        alignItems: 'stretch',
        alignContent: isSingleRowThree ? 'center' : 'stretch',
      }}
    >
      {spec.cards.map((card, idx) => {
        const p = getTone(card.tone);
        return (
          <div
            key={idx}
            style={{
              backgroundColor: '#FAF8F4',
              border: '2px solid #E7E5E4',
              borderTop: `8px solid ${p.main}`,
              borderRadius: 18,
              boxShadow: '0 8px 24px rgba(24, 24, 27, 0.06)',
              padding: isSingleRowThree ? '32px 30px' : '26px 28px',
              minHeight: isSingleRowThree ? 440 : undefined,
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: isSingleRowThree ? 22 : 14,
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 18,
                top: 4,
                fontFamily: FONT_SERIF,
                fontSize: 88,
                fontWeight: 700,
                lineHeight: 1,
                color: p.badgeBg,
                userSelect: 'none',
              }}
            >
              {card.indexLabel}
            </div>

            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 16,
                    fontWeight: 700,
                    color: '#FFFFFF',
                    backgroundColor: p.main,
                    padding: '4px 11px',
                    borderRadius: 6,
                  }}
                >
                  {card.indexLabel}
                </span>
                {card.badge ? (
                  <span
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: p.badgeText,
                      backgroundColor: p.badgeBg,
                      padding: '4px 12px',
                      borderRadius: 999,
                    }}
                  >
                    {card.badge}
                  </span>
                ) : null}
              </div>

              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: isSingleRowThree ? 33 : cols === 3 ? 30 : 32,
                  fontWeight: 700,
                  color: '#18181B',
                  lineHeight: 1.28,
                  marginBottom: isSingleRowThree ? 16 : 12,
                }}
              >
                {card.title}
              </div>

              <div
                style={{
                  fontSize: isSingleRowThree ? 23 : cols === 3 ? 21 : 22,
                  lineHeight: isSingleRowThree ? 1.62 : 1.54,
                  color: '#44403C',
                }}
              >
                {card.detail}
              </div>
            </div>

            {card.example ? (
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  padding: '10px 14px',
                  borderRadius: 10,
                  backgroundColor: '#FFFFFF',
                  borderLeft: `4px solid ${p.main}`,
                  fontSize: 18,
                  fontWeight: 600,
                  color: '#57534E',
                }}
              >
                {card.example}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/* ==================== 5. ALTERNATING ABOVE/BELOW EDITORIAL TIMELINE ==================== */
const TimelineDiagram: React.FC<{ spec: NonNullable<DiagramSpec['timeline']> }> = ({ spec }) => {
  const events = spec.events;
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        flex: 1,
        gap: 16,
      }}
    >
      {/* Alternating Grid: Top Row / Central Spine / Bottom Row */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {/* Top Row (even indices: 0, 2, 4...) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${events.length}, 1fr)`,
            gap: 18,
            minHeight: 224,
            alignItems: 'end',
          }}
        >
          {events.map((ev, idx) => {
            if (idx % 2 !== 0) return <div key={idx} />;
            const p = getTone(ev.tone ?? 'cobalt');
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div
                  style={{
                    width: '100%',
                    backgroundColor: '#FAF8F4',
                    border: `2px solid ${p.border}`,
                    borderTop: `6px solid ${p.main}`,
                    borderRadius: 14,
                    boxShadow: '0 8px 20px rgba(24,24,27,0.06)',
                    padding: '18px 20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, color: p.main }}>
                      {ev.year}
                    </span>
                    {ev.tag ? (
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: p.badgeText,
                          backgroundColor: p.badgeBg,
                          padding: '2px 9px',
                          borderRadius: 999,
                        }}
                      >
                        {ev.tag}
                      </span>
                    ) : null}
                  </div>
                  <div style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: '#18181B', marginBottom: 6 }}>
                    {ev.title}
                  </div>
                  <div style={{ fontSize: 19, lineHeight: 1.48, color: '#44403C' }}>{ev.detail}</div>
                </div>
                <div style={{ width: 3, height: 26, backgroundColor: p.main }} />
              </div>
            );
          })}
        </div>

        {/* Central Horizontal SVG Spine with Milestone Dots */}
        <div style={{ position: 'relative', height: 34, display: 'flex', alignItems: 'center' }}>
          <svg width="100%" height="34" viewBox="0 0 1780 34" preserveAspectRatio="none">
            <defs>
              <linearGradient
                id="timeline-grad"
                gradientUnits="userSpaceOnUse"
                x1="16"
                y1="17"
                x2="1742"
                y2="17"
              >
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="62%" stopColor="#D97706" />
                <stop offset="100%" stopColor="#E11D48" />
              </linearGradient>
            </defs>
            <line x1="16" y1="17" x2="1742" y2="17" stroke="url(#timeline-grad)" strokeWidth="6" strokeLinecap="round" />
            <path d="M 1732 7 L 1762 17 L 1732 27" stroke="#E11D48" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              gridTemplateColumns: `repeat(${events.length}, 1fr)`,
              gap: 18,
              alignItems: 'center',
            }}
          >
            {events.map((ev, idx) => {
              const p = getTone(ev.tone ?? (idx === events.length - 1 ? 'crimson' : 'cobalt'));
              return (
                <div key={idx} style={{ display: 'flex', justifyContent: 'center' }}>
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      backgroundColor: p.main,
                      border: '4px solid #FFFFFF',
                      boxShadow: `0 0 0 2.5px ${p.main}`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Row (odd indices: 1, 3, 5...) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${events.length}, 1fr)`,
            gap: 18,
            minHeight: 224,
            alignItems: 'start',
          }}
        >
          {events.map((ev, idx) => {
            if (idx % 2 === 0) return <div key={idx} />;
            const isLast = idx === events.length - 1;
            const p = getTone(ev.tone ?? (isLast ? 'crimson' : 'amber'));
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 3, height: 26, backgroundColor: p.main }} />
                <div
                  style={{
                    width: '100%',
                    backgroundColor: isLast ? '#18181B' : '#FAF8F4',
                    color: isLast ? '#FAFAF9' : '#18181B',
                    border: `2px solid ${isLast ? p.main : p.border}`,
                    borderBottom: `6px solid ${p.main}`,
                    borderRadius: 14,
                    boxShadow: isLast
                      ? '0 12px 28px rgba(225,29,72,0.16)'
                      : '0 8px 20px rgba(24,24,27,0.06)',
                    padding: '18px 20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 20,
                        fontWeight: 700,
                        color: isLast ? '#FDA4AF' : p.main,
                      }}
                    >
                      {ev.year}
                    </span>
                    {ev.tag ? (
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: isLast ? '#18181B' : p.badgeText,
                          backgroundColor: isLast ? '#FEF08A' : p.badgeBg,
                          padding: '2px 9px',
                          borderRadius: 999,
                        }}
                      >
                        {ev.tag}
                      </span>
                    ) : null}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: 28,
                      fontWeight: 700,
                      color: isLast ? '#FEF08A' : '#18181B',
                      marginBottom: 6,
                    }}
                  >
                    {ev.title}
                  </div>
                  <div style={{ fontSize: 19, lineHeight: 1.48, color: isLast ? '#E7E5E4' : '#44403C' }}>
                    {ev.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {spec.trendLabel ? (
        <div
          style={{
            alignSelf: 'center',
            padding: '10px 26px',
            borderRadius: 999,
            backgroundColor: '#18181B',
            color: '#FEF08A',
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          {spec.trendLabel}
        </div>
      ) : null}
    </div>
  );
};

/* ==================== 6. BENTO DATA JOURNALISM DASHBOARD ==================== */
const DataDiagram: React.FC<{ spec: NonNullable<DiagramSpec['data']> }> = ({ spec }) => {
  const isBento = spec.variant !== 'columns' && spec.metrics.length >= 2;

  if (isBento) {
    const [hero, ...others] = spec.metrics;
    const heroP = getTone(hero.tone);
    const pct = Math.max(8, Math.min(100, hero.barPercent ?? 90));
    const radius = 56;
    const circ = 2 * Math.PI * radius;
    const dashOffset = circ * (1 - pct / 100);

    return (
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '520px 1fr',
          gap: 24,
          flex: 1,
          alignItems: 'stretch',
        }}
      >
        {/* Left Hero Dark-Ink Metric Spotlight with Radial Ring Gauge */}
        <div
          style={{
            backgroundColor: '#18181B',
            color: '#FAFAF9',
            borderRadius: 20,
            borderTop: `10px solid ${heroP.main}`,
            boxShadow: '0 14px 34px rgba(24,24,27,0.18)',
            padding: '32px 34px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                backgroundColor: heroP.main,
                color: '#FFFFFF',
                padding: '6px 16px',
                borderRadius: 999,
                fontSize: 17,
                fontWeight: 700,
              }}
            >
              {hero.label}
            </span>
            <svg width="132" height="132" viewBox="0 0 132 132">
              <circle cx="66" cy="66" r={radius} stroke="rgba(255,255,255,0.14)" strokeWidth="11" fill="none" />
              <circle
                cx="66"
                cy="66"
                r={radius}
                stroke={heroP.main}
                strokeWidth="11"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 66 66)"
              />
              <text
                x="66"
                y="73"
                textAnchor="middle"
                fill="#FEF08A"
                fontFamily={FONT_MONO}
                fontSize="24"
                fontWeight="700"
              >
                {pct}%
              </text>
            </svg>
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 14 }}>
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 84,
                  fontWeight: 700,
                  lineHeight: 1,
                  color: '#FEF08A',
                }}
              >
                {hero.value}
              </span>
              {hero.unit ? (
                <span style={{ fontSize: 28, fontWeight: 700, color: '#D6D3D1' }}>{hero.unit}</span>
              ) : null}
            </div>
            <div style={{ fontSize: 23, lineHeight: 1.56, color: '#E7E5E4' }}>{hero.detail}</div>
            {hero.footnote ? (
              <div style={{ marginTop: 14, fontSize: 17, color: '#A8A29E' }}>{hero.footnote}</div>
            ) : null}
          </div>
        </div>

        {/* Right Stacked Warm Metric Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'space-between' }}>
          {others.map((m, idx) => {
            const p = getTone(m.tone);
            const mPct = Math.max(8, Math.min(100, m.barPercent ?? 78));
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  backgroundColor: '#FAF8F4',
                  border: '2px solid #E7E5E4',
                  borderLeft: `9px solid ${p.main}`,
                  borderRadius: 16,
                  boxShadow: '0 6px 18px rgba(24,24,27,0.05)',
                  padding: '22px 28px',
                  display: 'grid',
                  gridTemplateColumns: '230px 1fr',
                  gap: 24,
                  alignItems: 'center',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'inline-block',
                      fontSize: 15,
                      fontWeight: 700,
                      color: p.badgeText,
                      backgroundColor: p.badgeBg,
                      padding: '3px 11px',
                      borderRadius: 999,
                      marginBottom: 8,
                    }}
                  >
                    {m.label}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span
                      style={{
                        fontFamily: FONT_SERIF,
                        fontSize: 54,
                        fontWeight: 700,
                        lineHeight: 1.05,
                        color: p.main,
                      }}
                    >
                      {m.value}
                    </span>
                    {m.unit ? (
                      <span style={{ fontSize: 20, fontWeight: 700, color: '#57534E' }}>{m.unit}</span>
                    ) : null}
                  </div>
                </div>

                <div>
                  <svg width="100%" height="12" viewBox="0 0 400 12" preserveAspectRatio="none" style={{ marginBottom: 10 }}>
                    <rect x="0" y="1" width="400" height="10" rx="5" fill="#E7E5E4" />
                    <rect x="0" y="1" width={Math.round(4 * mPct)} height="10" rx="5" fill={p.main} />
                  </svg>
                  <div style={{ fontSize: 21, lineHeight: 1.5, color: '#292524' }}>{m.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${spec.metrics.length}, 1fr)`, gap: 24, flex: 1 }}>
      {spec.metrics.map((m, idx) => {
        const p = getTone(m.tone);
        return (
          <div
            key={idx}
            style={{
              backgroundColor: '#FAF8F4',
              border: '2px solid #E7E5E4',
              borderTop: `8px solid ${p.main}`,
              borderRadius: 16,
              padding: '28px 26px',
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 700, color: p.badgeText, marginBottom: 12 }}>
              {m.label}
            </div>
            <div style={{ fontFamily: FONT_SERIF, fontSize: 64, fontWeight: 700, color: p.main }}>
              {m.value}
              {m.unit ? <span style={{ fontSize: 24, color: '#57534E' }}> {m.unit}</span> : null}
            </div>
            <div style={{ marginTop: 14, fontSize: 21, lineHeight: 1.5, color: '#292524' }}>{m.detail}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ==================== 7. ASYMMETRIC SPLIT EDITORIAL SPREAD ==================== */
const SplitDiagram: React.FC<{ spec: NonNullable<DiagramSpec['split']> }> = ({ spec }) => {
  const isDark = spec.leftTheme !== 'warm';
  const p = getTone(spec.tone ?? 'crimson');

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '540px 1fr',
        gap: 28,
        flex: 1,
        alignItems: 'stretch',
      }}
    >
      {/* Left Anchor Panel */}
      <div
        style={{
          backgroundColor: isDark ? '#18181B' : '#FAF7F0',
          color: isDark ? '#FAFAF9' : '#18181B',
          borderRadius: 20,
          border: isDark ? 'none' : '2px solid #E7E0D6',
          borderLeft: `10px solid ${p.main}`,
          boxShadow: isDark
            ? '0 16px 36px rgba(24,24,27,0.18)'
            : '0 8px 24px rgba(24,24,27,0.06)',
          padding: '34px 36px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span
            style={{
              display: 'inline-block',
              fontSize: 16,
              fontWeight: 700,
              color: isDark ? '#18181B' : p.badgeText,
              backgroundColor: isDark ? '#FEF08A' : p.badgeBg,
              padding: '5px 14px',
              borderRadius: 999,
              marginBottom: 20,
            }}
          >
            {spec.heroLabel}
          </span>

          {spec.heroStat ? (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 18 }}>
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 78,
                  fontWeight: 700,
                  lineHeight: 1.05,
                  color: isDark ? '#FEF08A' : p.main,
                }}
              >
                {spec.heroStat}
              </span>
              {spec.heroUnit ? (
                <span style={{ fontSize: 26, fontWeight: 700, color: isDark ? '#D6D3D1' : '#57534E' }}>
                  {spec.heroUnit}
                </span>
              ) : null}
            </div>
          ) : null}

          <div
            style={{
              fontSize: 24,
              lineHeight: 1.62,
              color: isDark ? '#E7E5E4' : '#292524',
              fontWeight: 500,
            }}
          >
            {spec.heroBody}
          </div>
        </div>

        {spec.heroTags && spec.heroTags.length > 0 ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
            {spec.heroTags.map((tag, i) => (
              <span
                key={i}
                style={{
                  padding: '6px 14px',
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#FFFFFF',
                  border: isDark ? '1px solid rgba(255,255,255,0.18)' : '1px solid #D6D3D1',
                  fontSize: 17,
                  fontWeight: 600,
                  color: isDark ? '#F5F5F4' : '#44403C',
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* Right Breakdown Stack */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'space-between' }}>
        {spec.items.map((item, idx) => {
          const ip = getTone(item.tone ?? 'cobalt');
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                backgroundColor: '#FAF8F4',
                border: '2px solid #E7E5E4',
                borderRadius: 16,
                padding: '20px 26px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 20,
              }}
            >
              <div
                style={{
                  minWidth: 112,
                  padding: '6px 12px',
                  borderRadius: 10,
                  backgroundColor: ip.badgeBg,
                  color: ip.badgeText,
                  fontSize: 16,
                  fontWeight: 700,
                  textAlign: 'center',
                  marginTop: 2,
                  flexShrink: 0,
                }}
              >
                {item.tag}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 27,
                    fontWeight: 700,
                    color: '#18181B',
                    marginBottom: 6,
                  }}
                >
                  {item.title}
                </div>
                <div style={{ fontSize: 20, lineHeight: 1.5, color: '#44403C' }}>{item.detail}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 8. BESPOKE SVG CONCEPTUAL MODEL DIAGRAMS ==================== */
const VisualModelSvg: React.FC<{ model: VisualModelKind; labels?: Record<string, string> }> = ({
  model,
  labels = {},
}) => {
  if (model === 'tipping-point') {
    return (
      <svg width="100%" height="100%" viewBox="0 0 860 520" fill="none">
        <rect x="8" y="8" width="844" height="504" rx="22" fill="#FAF8F4" stroke="#E7E5E4" strokeWidth="2.5" />
        {/* Axes */}
        <line x1="76" y1="440" x2="800" y2="440" stroke="#78716C" strokeWidth="3" />
        <line x1="76" y1="70" x2="76" y2="440" stroke="#78716C" strokeWidth="3" />
        <text x="80" y="54" fill="#57534E" fontSize="19" fontWeight="700" fontFamily={FONT_SANS}>
          文化主导权 / 公共话语标准
        </text>
        <text x="720" y="476" fill="#57534E" fontSize="19" fontWeight="700" fontFamily={FONT_SANS}>
          媒介演进 →
        </text>

        {/* Blue Print Curve (declining past tipping point) */}
        <path
          d="M 86 125 C 230 128, 340 155, 445 258 C 540 350, 660 390, 785 404"
          stroke="#2563EB"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <text x="112" y="108" fill="#1D4ED8" fontSize="22" fontWeight="700" fontFamily={FONT_SERIF}>
          {labels.printLine ?? '铅字认识论（理性阐述）'}
        </text>
        <rect x="572" y="314" width="224" height="36" rx="18" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="1.5" />
        <text x="684" y="338" textAnchor="middle" fill="#1D4ED8" fontSize="19" fontWeight="700" fontFamily={FONT_SANS}>
          退化为“残余认识论”
        </text>

        {/* Crimson Screen Curve (rising past tipping point) */}
        <path
          d="M 86 410 C 235 400, 345 365, 445 258 C 545 150, 660 112, 785 98"
          stroke="#E11D48"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <text x="530" y="88" fill="#BE123C" fontSize="22" fontWeight="700" fontFamily={FONT_SERIF}>
          {labels.tvLine ?? '电视图像（娱乐超意识形态）'}
        </text>

        {/* Tipping Point Vertical Threshold */}
        <line x1="445" y1="68" x2="445" y2="440" stroke="#E11D48" strokeWidth="3.5" strokeDasharray="10 8" />
        <circle cx="445" cy="258" r="14" fill="#E11D48" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="352" y="200" width="186" height="42" rx="21" fill="#18181B" />
        <text x="445" y="227" textAnchor="middle" fill="#FEF08A" fontSize="20" fontWeight="700" fontFamily={FONT_SANS}>
          符号环境临界点
        </text>

        {/* River Metaphor Note */}
        <rect x="108" y="454" width="540" height="36" rx="8" fill="#EFF6FF" />
        <text x="124" y="478" fill="#1E40AF" fontSize="18" fontWeight="600" fontFamily={FONT_SANS}>
          河面看着还能划船（书仍在印），水下生态早已改写规则
        </text>
      </svg>
    );
  }

  if (model === 'balance-scale') {
    return (
      <svg width="100%" height="100%" viewBox="0 0 860 520" fill="none">
        <rect x="8" y="8" width="844" height="504" rx="22" fill="#FAF8F4" stroke="#E7E5E4" strokeWidth="2.5" />
        {/* Stand */}
        <polygon points="430,220 390,442 470,442" fill="#18181B" />
        <rect x="310" y="438" width="240" height="22" rx="11" fill="#18181B" />
        {/* Tilted Beam */}
        <g transform="rotate(-14 430 225)">
          <line x1="145" y1="225" x2="715" y2="225" stroke="#18181B" strokeWidth="10" strokeLinecap="round" />
          <circle cx="430" cy="225" r="14" fill="#FEF08A" stroke="#18181B" strokeWidth="5" />
        </g>

        {/* Left Heavy Pan (Overloaded Information) */}
        <line x1="158" y1="292" x2="112" y2="365" stroke="#57534E" strokeWidth="3" />
        <line x1="158" y1="292" x2="204" y2="365" stroke="#57534E" strokeWidth="3" />
        <path d="M 84 365 Q 158 398 232 365 Z" fill="#E11D48" />
        {/* Stacked News Blocks */}
        <rect x="63" y="182" width="196" height="38" rx="9" fill="#FFE4E6" stroke="#E11D48" strokeWidth="2.5" />
        <text x="161" y="207" textAnchor="middle" fill="#BE123C" fontSize="17" fontWeight="700" fontFamily={FONT_SANS}>
          万里外战火与政变
        </text>
        <rect x="55" y="226" width="212" height="38" rx="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <text x="161" y="251" textAnchor="middle" fill="#B45309" fontSize="17" fontWeight="700" fontFamily={FONT_SANS}>
          阿德莱德公主百日咳
        </text>
        <rect x="63" y="270" width="196" height="38" rx="9" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
        <text x="161" y="295" textAnchor="middle" fill="#1D4ED8" fontSize="17" fontWeight="700" fontFamily={FONT_SANS}>
          海量脱离语境消息
        </text>
        <text x="161" y="424" textAnchor="middle" fill="#BE123C" fontSize="22" fontWeight="700" fontFamily={FONT_SERIF}>
          信息过载（极重）
        </text>

        {/* Right High Feather Pan (Action ≈ 0) */}
        <line x1="700" y1="156" x2="656" y2="232" stroke="#57534E" strokeWidth="3" />
        <line x1="700" y1="156" x2="744" y2="232" stroke="#57534E" strokeWidth="3" />
        <path d="M 632 232 Q 700 262 768 232 Z" fill="#2563EB" />
        <rect x="615" y="96" width="170" height="44" rx="22" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
        <text x="700" y="124" textAnchor="middle" fill="#1D4ED8" fontSize="19" fontWeight="700" fontFamily={FONT_SANS}>
          个人行动 ≈ 0
        </text>
        <text x="700" y="292" textAnchor="middle" fill="#1D4ED8" fontSize="21" fontWeight="700" fontFamily={FONT_SERIF}>
          无能为力的旁观
        </text>
      </svg>
    );
  }

  if (model === 'dual-converge') {
    return (
      <svg width="100%" height="100%" viewBox="0 0 860 520" fill="none">
        <rect x="8" y="8" width="844" height="504" rx="22" fill="#FAF8F4" stroke="#E7E5E4" strokeWidth="2.5" />
        {/* Track 1: Orwell */}
        <rect x="44" y="64" width="290" height="136" rx="16" fill="#EFF6FF" stroke="#2563EB" strokeWidth="3" />
        <text x="68" y="106" fill="#1D4ED8" fontSize="25" fontWeight="700" fontFamily={FONT_SERIF}>
          奥威尔轨道（监控）
        </text>
        <text x="68" y="142" fill="#334155" fontSize="19" fontFamily={FONT_SANS}>
          大数据画像 · 行为追踪
        </text>
        <text x="68" y="172" fill="#334155" fontSize="19" fontFamily={FONT_SANS}>
          实时审查 · 精准定向投放
        </text>

        {/* Track 2: Huxley */}
        <rect x="44" y="316" width="290" height="136" rx="16" fill="#FFF1F2" stroke="#E11D48" strokeWidth="3" />
        <text x="68" y="358" fill="#BE123C" fontSize="25" fontWeight="700" fontFamily={FONT_SERIF}>
          赫胥黎轨道（沉溺）
        </text>
        <text x="68" y="394" fill="#334155" fontSize="19" fontFamily={FONT_SANS}>
          无限下拉短视频 · 情绪投喂
        </text>
        <text x="68" y="424" fill="#334155" fontSize="19" fontFamily={FONT_SANS}>
          30 秒即时多巴胺“解忧丸”
        </text>

        {/* Converging Curves */}
        <path d="M 334 132 C 445 132, 445 260, 540 260" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />
        <path d="M 334 384 C 445 384, 445 260, 540 260" stroke="#E11D48" strokeWidth="6" strokeLinecap="round" />
        <circle cx="534" cy="260" r="10" fill="#18181B" />

        {/* Converged Contemporary Hub */}
        <rect x="546" y="146" width="276" height="228" rx="22" fill="#18181B" stroke="#E11D48" strokeWidth="3.5" />
        <text x="684" y="206" textAnchor="middle" fill="#FEF08A" fontSize="28" fontWeight="700" fontFamily={FONT_SERIF}>
          当代算法屏幕
        </text>
        <line x1="604" y1="226" x2="764" y2="226" stroke="#E11D48" strokeWidth="3" />
        <text x="684" y="268" textAnchor="middle" fill="#FAFAF9" fontSize="20" fontWeight="600" fontFamily={FONT_SANS}>
          监控与沉溺不再互斥
        </text>
        <text x="684" y="302" textAnchor="middle" fill="#FAFAF9" fontSize="20" fontWeight="600" fontFamily={FONT_SANS}>
          合流运转 · 千人千面
        </text>
        <text x="684" y="342" textAnchor="middle" fill="#FDA4AF" fontSize="18" fontWeight="700" fontFamily={FONT_SANS}>
          信息茧房 × 情绪极化
        </text>
      </svg>
    );
  }

  // Default: concentric-rings
  return (
    <svg width="100%" height="100%" viewBox="0 0 860 520" fill="none">
      <rect x="8" y="8" width="844" height="504" rx="22" fill="#FAF8F4" stroke="#E7E5E4" strokeWidth="2.5" />
      <circle cx="430" cy="260" r="222" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="2.5" strokeDasharray="8 6" />
      <circle cx="430" cy="260" r="158" fill="#FEF3C7" stroke="#FCD34D" strokeWidth="2.5" />
      <circle cx="430" cy="260" r="96" fill="#18181B" stroke="#E11D48" strokeWidth="4" />
      <text x="430" y="252" textAnchor="middle" fill="#FEF08A" fontSize="26" fontWeight="700" fontFamily={FONT_SERIF}>
        {labels.center ?? '娱乐超意识形态'}
      </text>
      <text x="430" y="284" textAnchor="middle" fill="#E7E5E4" fontSize="17" fontFamily={FONT_SANS}>
        3.5 秒切镜视觉规则
      </text>
      <text x="430" y="132" textAnchor="middle" fill="#92400E" fontSize="20" fontWeight="700" fontFamily={FONT_SANS}>
        {labels.mid ?? '新闻 · 宗教 · 政治 · 教育全面重塑'}
      </text>
      <text x="430" y="66" textAnchor="middle" fill="#BE123C" fontSize="20" fontWeight="700" fontFamily={FONT_SANS}>
        {labels.outer ?? '整个公共文化：除了娱乐业没有其他行业'}
      </text>
    </svg>
  );
};

const VisualModelDiagram: React.FC<{ spec: NonNullable<DiagramSpec['visual']> }> = ({ spec }) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.22fr 1fr',
        gap: 26,
        flex: 1,
        alignItems: 'stretch',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <VisualModelSvg model={spec.model} labels={spec.svgLabels} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'space-between' }}>
        {spec.callouts.map((c, idx) => {
          const p = getTone(c.tone);
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                backgroundColor: '#FAF8F4',
                border: '2px solid #E7E5E4',
                borderLeft: `8px solid ${p.main}`,
                borderRadius: 16,
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    backgroundColor: p.badgeBg,
                    color: p.badgeText,
                    padding: '3px 11px',
                    borderRadius: 999,
                  }}
                >
                  {c.badge}
                </span>
                <span
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 27,
                    fontWeight: 700,
                    color: '#18181B',
                  }}
                >
                  {c.title}
                </span>
              </div>
              <div style={{ fontSize: 20, lineHeight: 1.52, color: '#44403C' }}>{c.detail}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==================== 9. MUSEUM-POSTER ASYMMETRIC PULL-QUOTE ==================== */
const QuoteDiagram: React.FC<{
  kicker?: string;
  title: string;
  spec: NonNullable<DiagramSpec['quote']>;
}> = ({ kicker, title, spec }) => {
  const p = getTone(spec.tone ?? 'crimson');

  const renderHighlightedText = () => {
    if (!spec.highlightPhrase || !spec.text.includes(spec.highlightPhrase)) {
      return spec.text;
    }
    const parts = spec.text.split(spec.highlightPhrase);
    return (
      <>
        {parts[0]}
        <span
          style={{
            backgroundColor: '#FEF08A',
            padding: '2px 10px',
            borderRadius: 6,
            boxDecorationBreak: 'clone',
          }}
        >
          {spec.highlightPhrase}
        </span>
        {parts.slice(1).join(spec.highlightPhrase)}
      </>
    );
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '268px 1fr',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Left Deep-Ink Architectural Band */}
      <div
        style={{
          backgroundColor: '#18181B',
          color: '#FAFAF9',
          padding: '64px 36px 140px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: `8px solid ${p.main}`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              letterSpacing: '0.16em',
              color: '#A8A29E',
              marginBottom: 14,
            }}
          >
            ORIGINAL QUOTE
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 30,
              fontWeight: 700,
              color: '#FEF08A',
              lineHeight: 1.35,
            }}
          >
            {spec.chapterBadge ?? kicker ?? '原典金句'}
          </div>
        </div>

        <svg width="112" height="84" viewBox="0 0 112 84" fill="none" style={{ opacity: 0.34 }}>
          <path
            d="M44 10C26 16 14 31 14 50C14 66 24 76 38 76C50 76 58 67 58 56C58 45 50 38 40 38C35 38 31 40 28 43C30 30 37 22 48 17L44 10Z"
            fill={p.main}
          />
          <path
            d="M96 10C78 16 66 31 66 50C66 66 76 76 90 76C102 76 110 67 110 56C110 45 102 38 92 38C87 38 83 40 80 43C82 30 89 22 100 17L96 10Z"
            fill={p.main}
          />
        </svg>

        <div style={{ fontSize: 18, lineHeight: 1.55, color: '#D6D3D1', fontWeight: 500 }}>
          {title}
        </div>
      </div>

      {/* Right Warm-Ivory Editorial Spread */}
      <div
        style={{
          padding: '92px 86px 146px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignSelf: 'flex-start',
            alignItems: 'center',
            gap: 10,
            padding: '6px 16px',
            borderRadius: 999,
            backgroundColor: p.badgeBg,
            color: p.badgeText,
            fontSize: 17,
            fontWeight: 700,
            marginBottom: 26,
          }}
        >
          {kicker ?? '原典精引'}
        </div>

        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: spec.text.length > 52 ? 42 : 50,
            fontWeight: 700,
            lineHeight: 1.56,
            color: '#18181B',
            marginBottom: 28,
            maxWidth: 1440,
          }}
        >
          “{renderHighlightedText()}”
        </div>

        <SketchUnderline width={300} color={p.main} />

        <div
          style={{
            marginTop: 22,
            fontSize: 22,
            fontWeight: 700,
            color: '#57534E',
            letterSpacing: '0.04em',
          }}
        >
          —— {spec.source}
        </div>

        {spec.commentary || spec.secondaryNote ? (
          <div
            style={{
              marginTop: 30,
              display: 'grid',
              gridTemplateColumns: spec.secondaryNote ? '1fr 1fr' : '1fr',
              gap: 20,
              maxWidth: 1400,
            }}
          >
            {spec.commentary ? (
              <div
                style={{
                  padding: '18px 24px',
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #E7E0D6',
                  borderLeft: `6px solid ${p.main}`,
                  borderRadius: 12,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 700, color: p.badgeText, marginBottom: 6 }}>
                  原典语境拆解
                </div>
                <div style={{ fontSize: 21, lineHeight: 1.52, color: '#292524' }}>
                  {spec.commentary}
                </div>
              </div>
            ) : null}

            {spec.secondaryNote ? (
              <div
                style={{
                  padding: '18px 24px',
                  backgroundColor: '#FFFFFF',
                  border: '1.5px solid #E7E0D6',
                  borderLeft: '6px solid #18181B',
                  borderRadius: 12,
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 700, color: '#44403C', marginBottom: 6 }}>
                  现实延伸回看
                </div>
                <div style={{ fontSize: 21, lineHeight: 1.52, color: '#292524' }}>
                  {spec.secondaryNote}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};
