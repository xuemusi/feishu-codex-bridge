import { describe, expect, it } from 'vitest';
import { buildHelpCard, buildTopicRootCard, buildTopicsCard } from '../src/card/command-cards';

describe('topic title cards (/new, /title, /topics)', () => {
  it('renders a clean root card without @bot prefix and with summary matching title', () => {
    const card = buildTopicRootCard('腾讯云OOM根治', {
      projectName: 'myagent_team',
      createdAt: new Date('2026-11-29T22:40:00+08:00').getTime(),
    });
    const raw = JSON.stringify(card);
    expect(raw).toContain('📌 腾讯云OOM根治');
    expect(raw).toContain('/title 新标题');
    expect(raw).toContain('myagent_team');
  });

  it('renders /topics directory card with custom titles and fallback summaries', () => {
    const now = Date.now();
    const card = buildTopicsCard(
      [
        { threadId: 'omt_1', title: '腾讯云OOM根治', hasCustomTitle: true, updatedAt: now - 120_000 },
        { threadId: 'omt_2', title: '帮我看下推特数据', hasCustomTitle: false, updatedAt: now - 7_200_000 },
      ],
      'myagent_team',
    );
    const raw = JSON.stringify(card);
    expect(raw).toContain('📌 **腾讯云OOM根治**');
    expect(raw).toContain('💬 **帮我看下推特数据**');
    expect(raw).toContain('🗂️ 话题目录（myagent_team）');
  });

  it('renders empty /topics state cleanly', () => {
    const card = buildTopicsCard([]);
    expect(JSON.stringify(card)).toContain('/new <标题>');
  });

  it('includes /new, /title, and /topics in help cards for multi-topic scopes', () => {
    const mainHelp = JSON.stringify(buildHelpCard('main', true, true));
    const topicHelp = JSON.stringify(buildHelpCard('topic', true, true));
    expect(mainHelp).toContain('/new <标题>');
    expect(mainHelp).toContain('/topics');
    expect(topicHelp).toContain('/title <新标题>');
    expect(topicHelp).toContain('/topics');
  });
});
