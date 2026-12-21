/**
 * Agent-scope plugin for the `novel-studio` preset. It gives the Novel Studio
 * chat its own voice, tools, and project context, so it is not a general
 * coding assistant.
 *
 * Tool restriction uses `allow` so only the two Novel Studio operations remain
 * visible; the system context is a required entry that reads the project from
 * the Session's working directory.
 */
import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-system-prompt'
import type {} from '@deepseek-ai/dsh-tools'
import type {} from '@deepseek-ai/dsh-working-directory'
import { projectContextSync } from './shared-context.ts'

export const name = 'novel-panel-preset'
export const inject = ['tools', 'systemPrompt', 'workingDirectory']

const CONTEXT = 'novel-studio:project'

export function apply(ctx: Context): void {
  // Only Novel Studio tools: the agent edits the novel through the same
  // operations the workbench UI uses, never through general file/shell tools.
  ctx.tools.restrict({ allow: ['novel_read', 'novel_update'] })

  ctx.systemPrompt.context({
    name: CONTEXT,
    order: ctx.systemPrompt.getContextOrder('WORKING_DIRECTORY'),
    required: false,
    interpolate: false,
    text: ({ agent }) => agent === undefined ? '' : projectContextSync(ctx.workingDirectory.get(agent.session)),
  })
}
