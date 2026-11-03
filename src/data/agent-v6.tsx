import React from 'react'
import type { Project } from '@/data/projects'
import { Indicators } from '@/components/agent-v6/Indicators'
import { Turn } from '@/components/agent-v6/Turn'
import { ModulePath } from '@/components/agent-v6/ModulePath'
import { Servers } from '@/components/agent-v6/Servers'
import { Bars } from '@/components/agent-v6/Bars'
import { Flow } from '@/components/agent-v6/Flow'
import { Sweep } from '@/components/agent-v6/Sweep'
import { Versions } from '@/components/agent-v6/Versions'
import { Scores } from '@/components/agent-v6/Scores'
import { Img } from '@/components/Img'
import { MediaRow } from '@/components/MediaRow'
import { Video } from '@/components/Video'
import { nothingPhone } from '@/data/phone'

/** A run of the build-flow prototype, the 414x916 screen recorded at 2x with the
 *  bezel edge cropped off, set in the phone render at the same 720px screen as
 *  the Essential Apps Mobile recordings. Clips are cached for a day under the
 *  same name, so bump the take when they are re-recorded. */
const take = 4
const phone = (name: string) => <Video src={`/videos/agent-v6/${name}.mp4?t=${take}`} width={824} height={1828} displayHeight={720} frame={nothingPhone} />

/** Figures come from the internal bench reports (13–14 Oct 2026), the agent
 *  design doc, the prod prompt study (20 Oct 2026) and the caching spike
 *  (14 Oct 2026). They are internal numbers and need Nothing's sign-off before
 *  this is listed. Five parts, each with sub-chapters (level 2). The figures
 *  share one drawing style: Turn's frame, mono capitals, hairlines and the
 *  site's greys (see .turn in globals.css). */

export const agentV6: Project = {
  slug: 'agent-v6',
  title: 'Essential Apps Agent',
  tagline: 'Rewriting the agent that writes the widgets',
  date: '2026',
  company: 'Nothing',
  contribution: 'Investigation, Agent architecture, Evaluation',
  // listed once the internal figures are signed off
  hidden: true,
  layout: 'article',
  sections: [
    // ------------------------------------------------------------ 0
    {
      title: 'Before and after',
      body: <>
        <p>This is a long article about rewriting an AI agent, and most of it is measurement of where the time went, what each widget cost, which prompts failed and why. It is easy to read all of that and still not know what changed for the person holding the phone. So before any of it, the change itself.</p>
        <p>Both phones below get the same request. The rest of the article is how we got from one to the other.</p>
      </>,
      media: (
        <MediaRow together>
          {phone('before')}
          {phone('after')}
        </MediaRow>
      ),
      bare: true,
    },
    // ------------------------------------------------------------ 1
    {
      title: 'Overview',
      body: <>
        <p>Essential Apps turns a sentence into a widget on a Nothing phone. An agent writes the code, a build compiles it, the phone renders it. By October 2026 the agent was 18,400 lines of Python, ran three sub-agents a turn, and one widget in ten that it called built never drew anything.</p>
        <p>I investigated why, wrote the replacement, and built the way we measure it. The new agent is one model with no sub-agents, eight tools where the legacy agent had seventeen, and the real compiler in the loop. It runs on a much smaller model than the legacy agent needed, renders everything it builds, in half the time, at a 50th of the cost.</p>
      </>,
      media: (
        <Indicators
          label="One bar for the legacy agent at 100%, with the new agent marked inside it. A 0% failure rate against 7%. 98% less cost, $0.005 against $0.25 per widget. 47% less time, 49 s against 92 s."
          indicators={[
            { share: 0, change: '0% failure rate', detail: '0% against 7%', level: 0, tone: 'light' },
            { share: 0.47 / 25.34, change: '98% less cost', detail: '$0.005 against $0.25 per widget', level: 1, tone: 'mid' },
            { share: 49 / 92, change: '47% less time', detail: '49 s against 92 s', level: 2, tone: 'dark' },
          ]}
        />
      ),
      bare: true,
    },

    // ------------------------------------------------------------ 2
    {
      title: 'The legacy agent',
      body: <p>The agent had grown for a year without a way to know whether what it wrote worked. In place of that it had grown substitutes, and then guards to defend the substitutes from each other.</p>,
    },
    {
      title: 'Architecture',
      level: 2,
      body: <>
        <p>A turn began before the main model had read the request. A Haiku model read the whole chat and guessed which device capabilities the widget needed, such as location, audio or storage, and the tested module for each was pasted into the system prompt. It was there to make the main model use those modules. The paste was re-sent, uncached, on every step. Then the main model ran up to fifteen steps over seventeen tools.</p>
        <p>Three more helper models hid in those tools. One chose the colour theme, in two Haiku calls. One chose which app a tap should open. One searched the web for a public API. Each had its own prompt, parser and silent fallback. When the theme picker failed, the widget fell back to the default Nothing theme, usually a dark colour scheme with red accents. That is why so many of them looked the same.</p>
      </>,
      media: (
        <Turn
          label="One turn of the legacy agent. A Haiku model picks device modules before the turn, a system prompt is re-sent on every step, and the main model, Sonnet, calls tools, three of which make Haiku calls of their own; the theme tool makes two, one choosing the Nothing look or a custom one and one picking five colours."
          steps={[
            { name: 'Capability resolver', tag: 'Haiku', lines: ['Picks device modules from the whole chat'] },
            { name: 'System prompt', lines: ['7.5k tokens of rules + 3.6–8.4k of pasted code', 'Re-sent, uncached, on every step'] },
            { name: 'Main model', tag: 'Sonnet', lines: ['Up to 15 steps over 17 tools', 'Next move chosen by grepping for [ERROR]'] },
          ]}
          tools={[
            { name: 'Write file', lines: ['Straight to the database'] },
            { name: 'Layout', lines: ['Guesses, never measures'] },
            { name: 'Validator', lines: ['61 regexes, never compiles', 'Twelve guards around it'] },
            { name: 'Theme', tag: 'Haiku ×2', lines: ['First picks Nothing or custom', 'Second picks five colours'] },
            { name: 'App link', tag: 'Haiku', lines: ['Picks the app a tap opens'] },
            { name: 'Search', tag: 'Haiku', lines: ['Finds a public API'] },
          ]}
        />
      ),
      bare: true,
    },
    {
      title: 'Code through the model',
      level: 2,
      body: <p>The tested modules we wanted in every widget, such as location, audio and storage, reached it through the capability resolver. Once the Haiku model had picked a capability, its module was flattened into the system prompt, and the main Sonnet model retyped it into <code>App.tsx</code>. The audio module alone was 900 lines, or 8,400 tokens re-read on every step and then typed out once more. The validator checked the paste by grepping for a marker name.</p>,
      media: (
        <ModulePath
          label="How tested modules reached a legacy widget. For a run tracker that beeps every kilometre, the capability resolver, a Haiku model, picks location.tsx and audio.tsx from a library of eleven module files. Both are pasted whole into the main Sonnet model's system prompt beside 7.5k tokens of rules and re-sent on every step. Sonnet retypes each into App.tsx, and the validator checks the copies only by grepping for a marker name."
          chat="A run tracker that beeps every kilometre"
          modules={[
            { name: 'location.tsx', picked: true },
            { name: 'audio.tsx', picked: true },
            { name: 'storage.tsx' },
            { name: 'camera.tsx' },
            { name: 'gallery.tsx' },
            { name: 'compass.tsx' },
            { name: 'accelerometer.tsx' },
            { name: 'pedometer.tsx' },
            { name: 'contacts_read.tsx' },
            { name: 'calendar_write.tsx' },
            { name: 'daily_tracker.tsx' },
          ]}
          rules="rules, 7.5k tokens"
          copies={[{ name: 'location, retyped' }, { name: 'audio, retyped' }, { name: 'the rest of the code', muted: true }]}
          validator={['Greps for each module’s marker name', 'A rename fails, a rewrite passes']}
        />
      ),
      bare: true,
    },
    {
      title: 'No compiler',
      level: 2,
      body: <>
        <p>The agent never compiled anything. In place of a compiler it had a 1,901-line validator of 61 regular expressions, and a hand-kept Python copy of <code>package.json</code>. The real build ran after the turn, on a separate worker, once the run was already marked done. If it failed, the agent never heard.</p>
        <p>Because the validator&apos;s verdict was unreliable, twelve guards had grown around it, and the loop chose its next move by searching tool output for <code>[ERROR]</code>.</p>
      </>,
      media: (
        <Servers
          label="A legacy turn ran on the agent worker, writing and regex-checking, replying with the files saved, then marking the run done and telling the phone. Only then did a separate build worker compile the widget, and a failed build never came back to the agent."
          servers={[
            { name: 'Agent worker', line: 'The turn', steps: [['Write', 'Regex check'], ['Reply', 'Files saved'], ['Run done', 'Phone told']] },
            { name: 'Build worker', line: 'After the turn', steps: [['Compile', 'Pass or fail']] },
          ]}
          back="← No feedback. A failed build never reaches the agent"
        />
      ),
      bare: true,
    },
    {
      title: 'Happy on a crash',
      level: 2,
      body: <>
        <p>Every file write went straight to the database, so a turn that died on step eight had already saved steps one to seven. That left a half-made version, a build of it, and a version pill in the chat.</p>
        <p>And a run reported success even when the widget crashed on the phone. In a sweep of 193 versions on production, 22 never rendered, usually from code calling a helper it had never declared. The regexes could not see it; the compiler was never asked.</p>
      </>,
      media: (
        <Sweep
          name="193 versions on production"
          tag="22 never rendered"
          line="Every one recorded as succeeded"
          total={193}
          stuck={[3, 7, 15, 22, 31, 38, 44, 57, 63, 69, 78, 86, 95, 101, 112, 120, 133, 141, 150, 162]}
          blank={[47, 171]}
          label="193 widget versions from a production sweep; 22 never rendered, 20 stuck on a loading spinner and 2 drew nothing, all recorded as succeeded"
        />
      ),
      bare: true,
    },
    {
      title: 'How I found it',
      level: 2,
      body: <>
        <p>I read the agent end to end, rendered its prompt and tool schemas to count what each step sent, and traced one turn from phone to database. The numbers made the argument.</p>
        <p>Then I ran it at volume on a phone, with 100 prompts in two sizes, each captured at the first rendered frame. Seven builds never rendered. I wrote the flaws up in one list so the rewrite could be checked against it. None of them should survive.</p>
      </>,
      media: (
        <Bars
          shared
          groups={[
            { name: 'Cached, once an hour', tag: '12.6k', bars: [
              { name: 'Static prompt', value: 7.5, shown: '7.5k', tone: 'light' },
              { name: 'Tool schemas', value: 5.1, shown: '5.1k', tone: 'light' },
            ] },
            { name: 'Uncached, every step', tag: '12.9k', line: 'Sent again on all six steps, about 77k a turn', bars: [
              { name: 'Context', value: 0.8, shown: '0.8k' },
              { name: 'Pasted audio module', value: 8.4, shown: '8.4k' },
              { name: 'Location + storage', value: 3.6, shown: '3.6k' },
            ] },
          ]}
          label="Input tokens sent on each step of a six-step audio widget turn, split into cached and uncached parts"
        />
      ),
      bare: true,
    },

    // ------------------------------------------------------------ 3
    {
      title: 'The new agent',
      body: <p>One model in one thread, eight tools, and the compiler inside the loop. About 1,800 lines against 18,400.</p>,
    },
    {
      title: 'How it works',
      level: 2,
      body: <>
        <p>The loop is 126 lines. It calls the model, runs its tools, appends the results and repeats. TypeScript runs after every write and its errors go back to the model. When the model stops, TypeScript and Metro must both pass before the turn can end. Three red builds end it with a plain apology.</p>
        <p>All edits happen on a temp copy; only a green turn is saved, so a failed turn leaves no half-made version. A <code>declare</code> tool writes the tested modules as read-only files and returns their imports and type signatures, so nothing is retyped and a wrong import is a type error.</p>
      </>,
      media: (
        <Turn
          steps={[
            { name: 'Stage', lines: ["The previous version's files, into a temp dir"] },
            { name: 'Prompt', lines: ['56 lines of rules, the files inlined, the spec'] },
            {
              name: 'Loop', tag: 'One model', lines: ['126 lines, 8 tools', 'tsc after every write, its errors back to the model'],
              chips: ['declare', 'fits', 'write', 'edit', 'delete', 'ask', 'search', 'fetch'],
              note: 'declare writes 11 capability modules, 29 hooks, app links and theme tokens, read-only',
            },
            { name: 'Finish gate', lines: ['tsc and Metro must pass', 'Three red builds end the turn'] },
            { name: 'Save', lines: ['The next version and spec, only on green'] },
          ]}
          label="One turn of the new agent: stage the files, build the prompt, run the loop with tsc after every write, pass the finish gate, save once on green"
        />
      ),
      bare: true,
    },
    {
      title: 'Results',
      level: 2,
      body: <p>The first runs did exactly what the legacy agent did, with nothing broken, on the same model. Then came the part the legacy agent could not do. Its regexes needed the strongest model to stay out of trouble. The new agent checks its own work, so it can run a much smaller model, and it lost nothing in the move. The legacy agent&apos;s cost is estimated from its tokens at list price; the new agent&apos;s is what was billed.</p>,
      media: (
        <Bars
          groups={[
            { name: 'Median time to a widget', bars: [
              { name: 'Legacy agent', value: 92, shown: '92 s', tone: 'light' },
              { name: 'New agent', value: 49, shown: '49 s' },
            ] },
            { name: 'Cost per widget', bars: [
              { name: 'Legacy agent', value: 0.25, shown: '$0.25', tone: 'light' },
              { name: 'New agent', value: 0.005, shown: '$0.005' },
            ] },
            { name: 'Mean input tokens per widget', bars: [
              { name: 'Legacy agent', value: 52174, shown: '52,174', tone: 'light' },
              { name: 'New agent', value: 4371, shown: '4,371' },
            ] },
            { name: 'Rendered, of 100', bars: [
              { name: 'Legacy agent', value: 89, shown: '89', tone: 'light' },
              { name: 'New agent', value: 90, shown: '90' },
            ] },
          ]}
          label="Legacy agent and new agent on the same 100 prompts: median time, cost per widget, input tokens and rendered counts"
        />
      ),
      bare: true,
    },
    {
      title: 'Faster checks',
      level: 2,
      body: <p>The first version was twice as slow as the legacy agent. Timing each stage showed the model was not the slow part. Every write ran a cold <code>tsc</code> on a worker with half a CPU, and the finish ran it again plus Metro. TypeScript 7&apos;s native compiler, <code>tsgo</code>, became the loop&apos;s only check, with Metro run once on the build worker. The median turn went from 161 to 49 seconds.</p>,
      media: (
        <Flow
          rows={[
            {
              name: 'First version', tag: '161 s median',
              lines: ['Each cold tsc about 7.5 s on a half-CPU worker', 'Metro at the gate, then again for delivery'],
              steps: [
                { name: 'Write', tone: 'muted' }, { name: 'tsc, cold' },
                { name: 'Write', tone: 'muted' }, { name: 'tsc, cold' },
                { name: 'tsc' }, { name: 'Metro' }, { name: 'Metro' },
              ],
            },
            {
              name: 'With tsgo', tag: '49 s median',
              lines: ['tsgo is the only check in the loop', 'Metro runs once, on the build worker, and that bundle ships'],
              steps: [
                { name: 'Write', tone: 'muted' }, { name: 'tsgo' },
                { name: 'Write', tone: 'muted' }, { name: 'tsgo' },
                { name: 'tsgo' }, { name: 'Metro, once' },
              ],
            },
          ]}
          label="The checks a turn ran before and after: a cold tsc after every write and Metro twice, against tsgo after every write and Metro once on the build worker"
        />
      ),
      bare: true,
    },
    {
      title: 'Colour',
      level: 2,
      body: <>
        <p>The agent&apos;s palettes are Radix colour scales. Each scale is twelve steps, each with a role, from backgrounds through hover and pressed surfaces, borders and solid fills to text. The agent asks for a step by role, not a hex value, so a widget is laid out the same in any hue.</p>
        <p>They are built in OKLCH, so hue and saturation hold across the steps and every step&apos;s contrast against the others is known in advance.</p>
      </>,
      media: (
        <MediaRow captions={['Nothing', 'Radix Indigo']}>
          <Img src="/images/agent-v6/iss-nothing-4x4.webp" alt="The ISS tracker widget in the Nothing theme: dark grey with a red marker" width={720} height={720} />
          <Img src="/images/agent-v6/iss-radix-indigo-4x4.webp" alt="The same ISS tracker in the Radix indigo scale" width={720} height={720} />
        </MediaRow>
      ),
    },

    // ------------------------------------------------------------ 4
    {
      title: 'Evals',
      body: <p>Measuring the agent turned out to matter as much as rewriting it. The suite we had could not see the failures users hit, so we built one from what users actually asked for and ran it on the phone.</p>,
    },
    {
      title: 'The previous suite',
      level: 2,
      body: <p>Forty-two YAML cases run through the loop locally. A clear prompt should produce code, a vague one should ask, a two-turn case should clarify then build. The assertions were <em>has code</em>, <em>at least 400 characters</em>, <em>contains import React</em>. It never compiled or rendered anything, so it could not see a widget that built and then spun forever. And its prompts were ours.</p>,
      media: (
        <Flow
          rows={[{
            name: 'The previous suite', tag: '42 cases',
            lines: ['Our own prompts, a mocked database, checks like 400+ chars', 'One widget in ten spun forever past it, recorded as success'],
            steps: [
              { name: 'Prompt', what: 'Ours' },
              { name: 'Loop', what: 'Mocked DB' },
              { name: 'Assert', what: 'Has code' },
              { name: 'Compile', what: 'Never run', tone: 'faint', cut: true },
              { name: 'Render', what: 'Never run', tone: 'faint' },
            ],
          }]}
          label="The old evaluation suite stopped at the agent's text output; compiling, rendering and the phone were never reached"
        />
      ),
      bare: true,
    },
    {
      title: 'Using the data we had',
      level: 2,
      body: <>
        <p>We took the first prompt of every production conversation from September 2025 to October 2026, hashed the user ids, scrubbed anything personal, and had a model label each by category, topic and whether it needed live data or the Nothing look.</p>
        <p>Most requests are variations on about ten widget types, and a third of second prompts are corrections. From that we wrote the test set, 100 prompts weighted like real use and ten-turn chains that edit one widget again and again.</p>
      </>,
      media: (
        <Bars
          groups={[
            { name: 'First prompts by family', tag: '23,712', line: 'From 6,463 people', bars: [
              { name: 'Time & routine', detail: 'Clocks, timers, to-dos', value: 28.8, shown: '28.8%' },
              { name: 'Play & personality', detail: 'Games, toys, pets, music', value: 25.4, shown: '25.4%' },
              { name: 'Live info', detail: 'Weather, sports, travel', value: 24.1, shown: '24.1%' },
              { name: 'Phone tools', detail: 'Status, controls, tools', value: 15.2, shown: '15.2%' },
              { name: 'Unclassified', value: 4.2, shown: '4.2%', tone: 'light' },
              { name: 'Bigger than a widget', detail: 'Full apps and dashboards', value: 2.3, shown: '2.3%', tone: 'light' },
            ] },
            { name: 'What the second prompt asks for', tag: 'Corrections, 37%', bars: [
              { name: 'Add a feature', value: 31.2, shown: '31.2%', tone: 'light' },
              { name: 'Change the look', value: 14.5, shown: '14.5%', tone: 'light' },
              { name: "Broken, won't load", value: 10.9, shown: '10.9%' },
              { name: "Doesn't fit", value: 8.8, shown: '8.8%' },
              { name: "Taps don't work", value: 6.3, shown: '6.3%' },
              { name: 'Live data wrong', value: 6.1, shown: '6.1%' },
              { name: "Can't reach phone data", value: 4.8, shown: '4.8%' },
            ] },
          ]}
          label="Share of 23,712 production prompts by family, and what second prompts ask for; 37% are corrections"
        />
      ),
      bare: true,
    },
    {
      title: 'A new eval system',
      level: 2,
      body: <p>The tests run on a phone, through the product. A debug service in the app posts each prompt, waits for the build, renders the widget in the real host and saves the first frame. Volume beat cleverness. One assertion misses a spinner, a hundred screenshots do not.</p>,
      media: (
        <Flow
          rows={[{
            name: 'The phone bench', tag: '90 min per 100',
            lines: ['100 prompts or ten-turn chains, four in flight', 'The report is a page of frames, with time, tokens and cost under each'],
            steps: [
              { name: 'Prompts', what: '100 per run' },
              { name: 'BenchService', what: 'Debug app' },
              { name: 'Run', what: 'Real API' },
              { name: 'Build', what: 'Metro' },
              { name: 'Render', what: 'First frame' },
            ],
          }]}
          label="The phone bench: a debug service posts prompts through the real product path and saves each widget's first frame"
        />
      ),
      bare: true,
    },
    {
      title: 'Edge cases',
      level: 2,
      body: <p>Twenty widgets built by the legacy agent, then the environment switched to the new one with the database kept. It continued every one and repaired the five left broken, given ordinary edits. The reverse was checked too. The legacy agent stayed behind a one-line switch, so a rollback was a deploy, not a revert.</p>,
      media: (
        <Versions
          name="Versions by the legacy agent, then the new"
          rows={[
            { name: 'Weather', legacy: 1, next: 2, healed: true },
            { name: 'Water tracker', legacy: 2, next: 1, healed: true },
            { name: 'Habit tracker', legacy: 3, next: 2, healed: true },
            { name: 'Shopping list', legacy: 4, next: 1, healed: true },
            { name: 'Stopwatch', legacy: 1, next: 2, healed: true },
            { name: 'Tic-tac-toe', legacy: 5, next: 2, healed: false },
          ]}
          groups={[
            { name: 'Turns built and rendered', bars: [
              { name: 'Legacy agent', value: 49 / 57, shown: '49 of 57', tone: 'light' },
              { name: 'New agent', value: 1, shown: '30 of 30' },
            ] },
            { name: 'Ten-turn edit chains finished', bars: [
              { name: 'Legacy agent', value: 2, shown: '2 of 5', tone: 'light' },
              { name: 'New agent', value: 5, shown: '5 of 5' },
            ] },
          ]}
          label="Twenty widgets built by the legacy agent, then continued by the new agent with the database kept; six shown, with the five the legacy agent left broken"
        />
      ),
      bare: true,
    },

    // ------------------------------------------------------------ 5
    {
      title: 'Caching',
      body: <p>The prompt study showed people ask for the same things, such as a clock, a pomodoro or a water tracker. Variations on a small set. That makes a different first turn possible, where the agent is kept for the long tail.</p>,
    },
    {
      title: 'A library of widgets',
      level: 2,
      body: <p>A stronger model, Claude Opus 5.5, builds each common widget type ahead of time and reviews its own render until it passes. Every user-facing value sits in one settings block and the whole look in one theme file, so a first prompt edits a reviewed template rather than starting from nothing. Each template is compiled once, and the bundle is shared.</p>,
    },
    {
      title: 'Picking with Jev',
      level: 2,
      body: <p>A decision model returns a probability for each allowed answer instead of writing text. One call to Jev asks three questions at once, picking the template and the look and deciding whether settings alone will do. Across 34 hand-labelled test prompts it beat embeddings on every count, at the same speed, and its third answer saves a wasted settings call on the prompts that need the agent.</p>,
      media: (
        <Scores
          columns={['Template', 'Look', 'Route', 'Time']}
          rows={[
            { name: 'Jev, decisions', cells: ['34/34', '34/34', '32/33', '0.4 s'], focus: true },
            { name: 'Embeddings', cells: ['31/34', '-', '-', '0.5 s'] },
            { name: 'Chat call, old picker', cells: ['33/34', '-', '-', '1.8 s'] },
          ]}
          label="Jev decisions against embeddings and the old chat picker on 34 test prompts: template, look and route accuracy, and time"
        />
      ),
      bare: true,
    },
    {
      title: 'Results',
      level: 2,
      body: <p>In a teammate&apos;s spike from October 2026, still behind flags, a world clock on the phone went from 51 seconds to 27, and to 21 with the pre-built bundle. The agent&apos;s share of the cost fell to a quarter, because 20 of 30 test prompts needed only the settings call. Delivery is now the wait; the same bundle installs in 9 seconds over USB.</p>,
      media: (
        <Flow
          rows={[
            {
              name: 'From scratch', tag: 'About 49 s',
              steps: [
                { name: 'Prompt', tone: 'muted' },
                { name: 'Agent', what: 'About 20 s' },
                { name: 'Compile', what: 'Metro, 5-15 s' },
                { name: 'Phone', what: 'Install' },
              ],
            },
            {
              name: 'From the library', tag: '21-27 s',
              lines: ['For new data or a new feature, the agent edits the template instead'],
              steps: [
                { name: 'Prompt', tone: 'muted' },
                { name: 'Jev', what: '0.4 s' },
                { name: 'Settings', what: 'About 3 s' },
                { name: 'Bundle', what: 'Pre-built' },
                { name: 'Phone', what: 'Install' },
              ],
            },
          ]}
          label="Two routes for a first prompt: from scratch through the agent in about 49 seconds, or through a template library in 21 to 27 seconds and a quarter of the cost"
        />
      ),
      bare: true,
    },
  ],
}
