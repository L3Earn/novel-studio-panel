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
import { aiConfigSync, projectContextSync } from './shared-context.ts'

export const name = 'novel-panel-preset'
export const inject = ['tools', 'systemPrompt']

const CONTEXT = 'novel-studio:project'
const PERSONA_SECTION = 'deployment:persona-prefix'

export function apply(ctx: Context): void {
  // Only Novel Studio tools: the agent edits the novel through the same
  // operations the workbench UI uses, never through general file/shell tools.
  ctx.tools.restrict({ allow: ['novel_read', 'novel_update'] })

  // The assistant's persona is read from the project's AI settings on every
  // prompt assembly, so edits in the Settings center apply to the next turn.
  ctx.systemPrompt.suppressRuntimeContext()
  ctx.systemPrompt.section({
    name: PERSONA_SECTION,
    order: ctx.systemPrompt.getSectionOrder('DEPLOYMENT_PERSONA_PREFIX'),
    interpolate: false,
    text: ({ agent }) => {
      if (agent === undefined) return ''
      const workingDirectory = ctx.get('workingDirectory')
      const cwd = workingDirectory === undefined ? undefined : workingDirectory.get(agent.session)
      const config = aiConfigSync(cwd)
      const parts = [config.chat.systemPrompt.trim()]
      if (config.chat.extraInstructions.trim() !== '') parts.push(config.chat.extraInstructions.trim())
      return parts.filter(Boolean).join('\n\n')
    },
  })

  ctx.systemPrompt.context({
    name: CONTEXT,
    order: ctx.systemPrompt.getContextOrder('WORKING_DIRECTORY'),
    // Required so the context survives suppressRuntimeContext() (the preset
    // keeps runtime-context snapshots off); an empty text contributes nothing.
    required: true,
    interpolate: false,
    text: ({ agent }) => {
      if (agent === undefined) return ''
      const workingDirectory = ctx.get('workingDirectory')
      if (workingDirectory === undefined) return ''
      const cwd = workingDirectory.get(agent.session)
      const config = aiConfigSync(cwd)
      if (!config.chat.includeProjectContext) return ''
      return projectContextSync(cwd, config.chat.contextMaxLines)
    },
  })
}
