/* ============================================
 * 言值 · Boss Key 伪装覆盖层
 * [FIX BUG_1] CSS Only 伪装 - 无需 DOM 操作
 * ============================================ */

import { useEffect, useCallback, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { DisguiseTheme } from '@/types/word'
import { useSettingsStore } from '@/stores/settingsStore'

const themeContent: Record<DisguiseTheme, { title: string; rows: ReactNode }> = {
  excel: {
    title: '工作簿1 - Excel',
    rows: (
      <div className="font-mono text-xs text-text-tertiary space-y-1.5">
        <div className="grid grid-cols-4 gap-2 pb-1 border-b border-text-muted/30">
          <span className="text-text-secondary font-semibold">A</span>
          <span className="text-text-secondary font-semibold">B</span>
          <span className="text-text-secondary font-semibold">C</span>
          <span className="text-text-secondary font-semibold">D</span>
        </div>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="grid grid-cols-4 gap-2">
            <span>{['项目预算', '市场分析', 'Q3 报表', '人员编制', '物料清单', '销售数据', '成本核算', '绩效考核', '培训计划', '合同台账', '费用报销', '周报汇总'][i]}</span>
            <span>{Math.floor(Math.random() * 50000 + 1000).toLocaleString()}</span>
            <span>{['已完成', '进行中', '待审批', '已完成'][Math.floor(Math.random() * 4)]}</span>
            <span>{['2026-05', '2026-04', '2026-06', '2026-03'][Math.floor(Math.random() * 4)]}</span>
          </div>
        ))}
      </div>
    ),
  },
  word: {
    title: '文档1 - Word',
    rows: (
      <div className="text-sm text-text-tertiary space-y-3">
        <h2 className="text-lg font-bold text-text-primary">2026年度 Q2 工作汇报</h2>
        <p>尊敬的领导：</p>
        <p>现将第二季度工作完成情况及第三季度计划汇报如下：</p>
        <p className="font-semibold text-text-secondary">一、核心指标完成情况</p>
        <p>本季度整体完成率为 94.7%，较去年同期提升 12.3 个百分点，其中重点项目交付率 100%，客户满意度达 98.2%。</p>
        <p className="font-semibold text-text-secondary">二、重点项目进展</p>
        <p>目前 5 个重大项目中，3 个已按期交付，2 个正处于验收阶段。供应链优化项目已累计节省成本约 380 万元。</p>
        <p className="font-semibold text-text-secondary">三、下季度规划</p>
        <p>计划启动数字化转型二期工程，预计投入 200 万元，配置专项团队 15 人。</p>
      </div>
    ),
  },
  vscode: {
    title: 'app.tsx — 言值',
    rows: (
      <div className="font-mono text-xs space-y-0.5">
        {[
          { ln: 1, text: 'import { useState, useEffect } from "react";', color: 'text-accent' },
          { ln: 2, text: 'import { useRouter } from "next/router";', color: 'text-accent' },
          { ln: 3, text: '', color: '' },
          { ln: 4, text: 'export default function App() {', color: 'text-info' },
          { ln: 5, text: '  const [loading, setLoading] = useState(true);', color: 'text-text-secondary' },
          { ln: 6, text: '  const router = useRouter();', color: 'text-text-secondary' },
          { ln: 7, text: '', color: '' },
          { ln: 8, text: '  useEffect(() => {', color: 'text-info' },
          { ln: 9, text: '    fetchUserData().then(setUser);', color: 'text-text-secondary' },
          { ln: 10, text: '  }, []);', color: 'text-info' },
          { ln: 11, text: '', color: '' },
          { ln: 12, text: '  return (', color: 'text-info' },
          { ln: 13, text: '    <main className="container">', color: 'text-warm' },
          { ln: 14, text: '      <Header user={user} />', color: 'text-warm' },
          { ln: 15, text: '      <Dashboard data={metrics} />', color: 'text-warm' },
          { ln: 16, text: '    </main>', color: 'text-warm' },
          { ln: 17, text: '  );', color: 'text-info' },
          { ln: 18, text: '}', color: 'text-info' },
        ].map(line => (
          <div key={line.ln} className="flex gap-3">
            <span className="text-text-muted w-6 text-right select-none">{line.ln}</span>
            <span className={line.color || 'text-text-tertiary'}>{line.text || '\u00A0'}</span>
          </div>
        ))}
      </div>
    ),
  },
  wechat: {
    title: '微信',
    rows: (
      <div className="space-y-3 text-sm">
        {[
          { name: '张经理', msg: '好的，收到，我安排一下', time: '14:32' },
          { name: '李工', msg: '那个需求文档我改好了，发你看看', time: '14:28' },
          { name: '王姐', msg: '今天下午 3 点别忘了开会哈', time: '14:15' },
          { name: '赵总', msg: '方案我看过了，整体思路没问题', time: '12:42' },
          { name: '行政小刘', msg: '下周团建大家投票选一下地点', time: '11:30' },
          { name: '前端群', msg: '[图片]', time: '10:15' },
          { name: '产品交流群', msg: '这个需求优先级 P1，尽快评审', time: '09:48' },
          { name: '运维-周', msg: '服务器扩容申请已审批通过', time: '昨天' },
        ].map(chat => (
          <div key={chat.name} className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-surface-pressed flex items-center justify-center text-xs font-bold text-text-tertiary">
              {chat.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <span className="font-medium text-text-primary text-sm">{chat.name}</span>
                <span className="text-[10px] text-text-muted">{chat.time}</span>
              </div>
              <p className="text-text-tertiary truncate text-xs">{chat.msg}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
  wiki: {
    title: 'Wikipedia — 维基百科',
    rows: (
      <div className="space-y-3 text-sm">
        <h2 className="text-xl font-serif text-text-primary border-b border-text-muted/30 pb-2">English language</h2>
        <p className="text-text-secondary leading-relaxed text-xs">
          English is a West Germanic language in the Indo-European language family, whose speakers, called Anglophones, originated in early medieval England on the island of Great Britain. The namesake of the language is the Angles, one of the ancient Germanic peoples that migrated to Britain.
        </p>
        <div className="bg-surface-pressed rounded-lg p-3 text-xs space-y-1">
          <div className="font-semibold text-text-primary">Contents</div>
          <div className="text-text-secondary">1. Classification</div>
          <div className="text-text-secondary">2. History</div>
          <div className="text-text-secondary ml-3">2.1 Overview of history</div>
          <div className="text-text-secondary ml-3">2.2 Old English</div>
          <div className="text-text-secondary">3. Geographical distribution</div>
          <div className="text-text-secondary">4. Phonology</div>
        </div>
        <p className="text-text-tertiary leading-relaxed text-xs">
          The earliest form of English is called Old English or Anglo-Saxon (c. 450–1150). Old English developed from a set of West Germanic dialects, often grouped as Anglo-Frisian or North Sea Germanic, and originally spoken along the coasts of Frisia, Lower Saxony and southern Jutland by Germanic peoples known to the historical record as the Angles, Saxons, and Jutes.
        </p>
      </div>
    ),
  },
  terminal: {
    title: 'Terminal — zsh',
    rows: (
      <div className="font-mono text-xs space-y-1">
        <div className="text-success">user@macbook ~ % ls -la</div>
        <div className="text-text-tertiary">
          total 48<br />
          drwxr-xr-x  12 user  staff   384 Jun  1 10:32 .<br />
          drwxr-xr-x   5 user  staff   160 May 28 09:15 ..<br />
          -rw-r--r--   1 user  staff  1254 May 30 16:22 .gitignore<br />
          drwxr-xr-x  10 user  staff   320 Jun  1 10:33 src<br />
          -rw-r--r--   1 user  staff   892 May 30 16:22 package.json
        </div>
        <div className="text-success mt-3">user@macbook ~ % npm run build</div>
        <div className="text-text-tertiary">
          &gt; yan-zhi@1.0.0 build<br />
          &gt; tsc -b && vite build<br />
          ✓ Compiled successfully in 4.2s<br />
          ✓ Build complete: dist/
        </div>
        <div className="text-success">user@macbook ~ % <span className="animate-pulse">▊</span></div>
      </div>
    ),
  },
}

export default function DisguiseOverlay() {
  const [visible, setVisible] = useState(false)
  const settings = useSettingsStore()

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      setVisible(v => !v)
    }
  }, [])

  useEffect(() => {
    if (settings.bossKeyEnabled) {
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [settings.bossKeyEnabled, handleKeyDown])

  const theme = settings.disguiseTheme || 'excel'
  const content = themeContent[theme]

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] bg-surface flex flex-col overflow-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {/* 伪装标题栏 */}
          <div className="flex items-center justify-between glass px-4 py-3 flex-shrink-0">
            <span className="text-sm font-medium text-text-secondary">{content.title}</span>
            <span className="text-[10px] text-text-muted">按 Esc 返回学习</span>
          </div>

          {/* 内容 */}
          <div className="flex-1 p-6 max-w-3xl mx-auto w-full">
            {content.rows}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
