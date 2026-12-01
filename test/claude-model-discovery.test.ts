import { describe, expect, it, vi } from 'vitest';
import type { ModelInfo as ClaudeSdkModelInfo, Query } from '@anthropic-ai/claude-agent-sdk';
import { ClaudeAgentBackend, type ClaudeSdkFacade } from '../src/agent/claude-agent/backend';

/** Minimal SDK Query stub: the discovery path only needs supportedModels + close. */
function fakeQuery(models: ClaudeSdkModelInfo[]) {
  const generator = (async function* () {})() as Query & {
    close: ReturnType<typeof vi.fn>;
    supportedModels: ReturnType<typeof vi.fn>;
  };
  generator.close = vi.fn();
  generator.supportedModels = vi.fn(async () => models);
  return generator;
}

describe('ClaudeAgentBackend.listModels', () => {
  it('loads user settings so gateway model catalogs reach the /model card', async () => {
    const query = fakeQuery([
      { value: 'default', displayName: 'Default (recommended)' },
      { value: 'opus', displayName: 'auto/deepseek-v4.1-flash[1m]' },
      { value: 'fable', displayName: 'Fable' },
      { value: 'auto/gpt-6.2-astra', displayName: 'GPT-6.2 Astra · routing group' },
    ] as ClaudeSdkModelInfo[]);
    const sdkQuery = vi.fn((_args: unknown) => query);
    const backend = new ClaudeAgentBackend(
      async () => ({ query: sdkQuery }) as unknown as ClaudeSdkFacade,
    );

    const models = await backend.listModels();

    expect(sdkQuery).toHaveBeenCalledTimes(1);
    // The SDK CLI only reports its built-in aliases when settings are disabled;
    // the user's provider config + modelPicker catalog must be loaded here.
    const options = (sdkQuery.mock.calls[0]![0] as { options: Record<string, unknown> })
      .options;
    expect(options.settingSources).toEqual(['user']);
    expect((options.env as Record<string, string>).FEISHU_CODEX_BRIDGE).toBe('1');
    expect(models.map((m) => m.id)).toEqual([
      'default',
      'opus',
      'fable',
      'auto/gpt-6.2-astra',
    ]);
    // Aliases mapped by ANTHROPIC_DEFAULT_*_MODEL would otherwise repeat the
    // target's label verbatim; keep the alias name visible.
    expect(models.map((m) => m.displayName)).toEqual([
      'Default (recommended)',
      'Opus → auto/deepseek-v4.1-flash[1m]',
      'Fable',
      'GPT-6.2 Astra · routing group',
    ]);
  });
});
