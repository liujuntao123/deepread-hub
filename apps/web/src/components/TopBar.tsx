import React from 'react';
import { Moon, PanelLeftClose, PanelLeftOpen, Sun, Type } from 'lucide-react';
import type { AppRouteMode, FontScale } from '@content/reading/types';

interface TopBarProps {
  route: AppRouteMode;
  bookTitle?: string;
  activeSectionKind?: 'decision' | 'article' | null;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onGoLibrary: () => void;
  onSelectDecision?: () => void;
  onSelectArticles?: () => void;
  fontScale: FontScale;
  onToggleFontScale: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  progress: number;
}

export const TopBar: React.FC<TopBarProps> = ({
  route,
  bookTitle,
  activeSectionKind = null,
  sidebarOpen = true,
  onToggleSidebar,
  onGoLibrary,
  onSelectDecision,
  onSelectArticles,
  fontScale,
  onToggleFontScale,
  isDark,
  onToggleTheme,
  progress,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#F4F4F0] dark:bg-[#0B0B0B] border-b-2 border-[#0A0A0A] dark:border-[#F4F4F0]">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 lg:px-8 h-12 sm:h-14 flex items-stretch justify-between gap-2 sm:gap-4">
        <a
          href="?"
          onClick={(e) => {
            e.preventDefault();
            onGoLibrary();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 sm:gap-3 md:pr-5 md:border-r border-[#D0D0C8] dark:border-[#2A2A27] whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
        >
          <span
            aria-hidden="true"
            className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-[#E10600] dark:bg-[#FF2A1F] shrink-0 transition-transform duration-150 group-hover:scale-110"
          />
          <span className="font-display text-[15px] sm:text-base font-extrabold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F0]">
            深度领读集
          </span>
        </a>

        {route === 'reader' && (
          <nav
            aria-label={bookTitle ? `${bookTitle} 阅读导航` : '阅读导航'}
            className="hidden md:flex items-stretch min-w-0"
          >
            <button
              type="button"
              onClick={onGoLibrary}
              className="px-4 inline-flex items-center text-xs font-semibold tracking-wider text-[#52524E] dark:text-[#A1A19A] hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] border-r border-[#D0D0C8] dark:border-[#2A2A27] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            >
              ← 书库
            </button>

            <button
              type="button"
              onClick={onSelectDecision}
              aria-current={activeSectionKind === 'decision' ? 'page' : undefined}
              className={`relative px-4 inline-flex items-center text-xs font-semibold tracking-wide border-r border-[#D0D0C8] dark:border-[#2A2A27] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSectionKind === 'decision'
                  ? 'bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A]'
                  : 'text-[#52524E] dark:text-[#A1A19A] hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] hover:bg-[#EAEAE4] dark:hover:bg-[#1C1C1A]'
              }`}
            >
              <span>决策卡</span>
              {activeSectionKind === 'decision' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E10600] dark:bg-[#FF2A1F]"
                />
              )}
            </button>

            <button
              type="button"
              onClick={onSelectArticles}
              aria-current={activeSectionKind === 'article' ? 'page' : undefined}
              className={`relative px-4 inline-flex items-center text-xs font-semibold tracking-wide border-r border-[#D0D0C8] dark:border-[#2A2A27] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSectionKind === 'article'
                  ? 'bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A]'
                  : 'text-[#52524E] dark:text-[#A1A19A] hover:text-[#0A0A0A] dark:hover:text-[#F4F4F0] hover:bg-[#EAEAE4] dark:hover:bg-[#1C1C1A]'
              }`}
            >
              <span>正文</span>
              {activeSectionKind === 'article' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E10600] dark:bg-[#FF2A1F]"
                />
              )}
            </button>

            {bookTitle && (
              <div className="hidden xl:flex items-center px-4 text-xs font-semibold text-[#52524E] dark:text-[#A1A19A] truncate">
                {bookTitle}
              </div>
            )}
          </nav>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
          {route === 'reader' && onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-pressed={sidebarOpen}
              aria-label={sidebarOpen ? '收起左侧目录' : '展开左侧目录'}
              title={sidebarOpen ? '收起目录（专注阅读）' : '展开目录'}
              className="hidden lg:inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-semibold text-[#0A0A0A] dark:text-[#F4F4F0] border border-[#0A0A0A] dark:border-[#44443F] hover:bg-[#0A0A0A] hover:text-[#F4F4F0] dark:hover:bg-[#F4F4F0] dark:hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
            >
              {sidebarOpen ? (
                <>
                  <PanelLeftClose className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>收起目录</span>
                </>
              ) : (
                <>
                  <PanelLeftOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>目录</span>
                </>
              )}
            </button>
          )}

          {route === 'reader' && (
            <button
              type="button"
              onClick={onToggleFontScale}
              aria-label={
                fontScale === 'standard'
                  ? '切换正文字号，当前标准'
                  : '切换正文字号，当前放大'
              }
              title={
                fontScale === 'standard'
                  ? '正文字号：标准（点击放大）'
                  : '正文字号：放大（点击恢复）'
              }
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 h-8 text-xs font-index font-medium text-[#0A0A0A] dark:text-[#F4F4F0] border border-[#0A0A0A] dark:border-[#44443F] hover:bg-[#0A0A0A] hover:text-[#F4F4F0] dark:hover:bg-[#F4F4F0] dark:hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
            >
              <Type className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{fontScale === 'standard' ? 'A' : 'A+'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 h-8 text-xs font-semibold tracking-wider text-[#0A0A0A] dark:text-[#F4F4F0] border border-[#0A0A0A] dark:border-[#F4F4F0] hover:bg-[#0A0A0A] hover:text-[#F4F4F0] dark:hover:bg-[#F4F4F0] dark:hover:text-[#0A0A0A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E10600]"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>白昼</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>暗室</span>
              </>
            )}
          </button>
        </div>
      </div>

      {route === 'reader' && (
        <>
          <nav
            aria-label="移动快捷跳转"
            className="grid md:hidden grid-cols-3 border-t border-[#D0D0C8] dark:border-[#2A2A27] divide-x divide-[#D0D0C8] dark:divide-[#2A2A27]"
          >
            <button
              type="button"
              onClick={onGoLibrary}
              className="py-2 text-[11px] font-semibold text-[#52524E] dark:text-[#A1A19A] text-center cursor-pointer"
            >
              ← 书库
            </button>
            <button
              type="button"
              onClick={onSelectDecision}
              className={`py-2 text-[11px] font-semibold text-center cursor-pointer ${
                activeSectionKind === 'decision'
                  ? 'bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A]'
                  : 'text-[#52524E] dark:text-[#A1A19A]'
              }`}
            >
              决策卡
            </button>
            <button
              type="button"
              onClick={onSelectArticles}
              className={`py-2 text-[11px] font-semibold text-center cursor-pointer ${
                activeSectionKind === 'article'
                  ? 'bg-[#0A0A0A] text-[#F4F4F0] dark:bg-[#F4F4F0] dark:text-[#0A0A0A]'
                  : 'text-[#52524E] dark:text-[#A1A19A]'
              }`}
            >
              正文
            </button>
          </nav>

          <div
            role="progressbar"
            aria-label="本篇阅读进度"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-[3px] w-full bg-[#D0D0C8] dark:bg-[#2A2A27] overflow-hidden"
          >
            <div
              className="h-full bg-[#E10600] dark:bg-[#FF2A1F] transition-transform duration-150 origin-left"
              style={{ transform: `scaleX(${progress / 100})` }}
            />
          </div>
        </>
      )}
    </header>
  );
};
