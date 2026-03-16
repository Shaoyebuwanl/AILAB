# AGENTS.md

## Project identity
Always read this file before making any changes.
This project is not a static course website and not a simple content display page.

It is a learning product for beginners to learn commercial AI video editing skills step by step, inspired by products like Duolingo in learning mechanics.

The product goal is to help a complete beginner go from:
- not knowing what content to make
- to being able to independently use AI to complete topic selection, scripting, voiceover, subtitles, rough cut, packaging, and publishing of short-form videos

The experience should feel like:
- guided
- lightweight
- structured
- motivating
- progress-driven
- beginner-friendly

Do not optimize only for visual appearance. Prioritize learning flow and product behavior.

---

## Core product rules

Always treat this project as a **learning app**, not a documentation page.

Every change should strengthen these product principles:

1. Small-step learning
   - Break learning into short lessons
   - One lesson should focus on one clear goal
   - A lesson should feel finishable in about 3–8 minutes

2. Clear path
   - The user must always know:
     - where they are
     - what they just finished
     - what to do next

3. Low cognitive overload
   - Do not dump all chapter content on screen at once
   - Prefer progressive disclosure
   - Prefer guided panels over long text walls

4. Immediate feedback
   - Quiz answers should return correctness + explanation
   - Task completion should produce visible completion feedback
   - Unlocking the next lesson should feel explicit

5. Progress and retention
   - Always show progress
   - Persist progress across refresh
   - Track incomplete work and wrong answers for review

6. AI tutor support
   - Every chapter and lesson should include AI help
   - Common learner difficulties must be anticipated
   - Every AI help block should include a copyable prompt

7. Checkpoint-based completion
   - Chapters should not be marked complete only because the user clicked around
   - A chapter should include a checkpoint or meaningful completion condition

---

## Source of truth

### Course data
The course content source of truth is the backend course structure generated from:

- `init-courses-db`

Do not move the course content into hardcoded frontend-only mock content unless explicitly requested.

Frontend should consume backend-generated course data whenever possible.

If frontend fallback data is temporarily required, keep it clearly structured and easy to replace, and do not let it become the long-term source of truth.

### Frontend entry
The main frontend entry is:

- `index.html`

Do not unnecessarily re-platform the project into a heavy framework unless explicitly asked.

Keep the current architecture lightweight and maintainable.

---

## Required learning structure

If the data structure is too chapter-heavy, evolve it toward a learning-product structure.

Preferred hierarchy:

- course
- chapter
- lesson
- task
- quiz
- aiHelp
- checkpoint
- review/progress state

### Minimum learning entities

Each chapter should ideally include:
- chapter title
- chapter description
- estimated time
- chapter outcome
- lessons
- checkpoint
- AI help scenarios

Each lesson should ideally include:
- id
- chapterId
- order
- type
- title
- objective
- short content
- estimatedMinutes
- task
- optional quiz
- aiHelp
- completion criteria

Supported lesson types should include, where useful:
- intro
- reading
- example
- prompt-practice
- mini-quiz
- action-task
- checkpoint
- review

Each task should ideally include:
- title
- instructions
- expected output
- self-check criteria

Each quiz should ideally include:
- question
- choices
- answer
- explanation

Each AI help block should ideally include:
- scenario
- how AI helps
- sample prompt
- fallback tip

---

## UX rules

When editing the learning experience, follow these rules:

1. First-time entry
   - The user should be automatically guided to the first meaningful lesson
   - Avoid blank or ambiguous starting states

2. Current focus
   - Always highlight the current lesson
   - Show current chapter, lesson step number, and next recommended action

3. Unlocking
   - Later lessons should appear locked or visually secondary until appropriate
   - Completing a lesson should unlock the next lesson in a visible way

4. Completion feedback
   - On lesson completion, show clear success feedback
   - On chapter completion, show clear milestone feedback

5. Quiz UX
   - Clicking an option is not enough; the user should see whether they were correct
   - Always show explanation after submission
   - Wrong answers should feed into review or retry

6. Review UX
   - Users should be able to revisit wrong answers or incomplete work
   - Review should be visible and actionable

7. AI tutor UX
   - AI help should not be hidden too deeply
   - Prompts should be easy to copy
   - Prompts should be practical and beginner-friendly

8. Writing style
   - User-facing text should be in Chinese
   - Tone should be clear, supportive, product-like, and beginner-friendly
   - Do not sound like internal engineering documentation

---

## State management rules

Persist user learning state locally unless a backend persistence layer already exists and is in scope.

At minimum, preserve:
- current lesson
- completed lessons
- completed chapters
- quiz answer history
- wrong answers for review
- checkpoint completion
- progress summary

Use `localStorage` unless a different mechanism is already part of the project and clearly better.

Refreshing the page should not reset meaningful learning progress.

When updating state logic:
- avoid fragile implicit assumptions
- handle missing or partial localStorage data safely
- avoid crashes on first load or corrupted saved state

---

## Frontend engineering rules

Keep frontend changes pragmatic and lightweight.

Preferred approach:
- use existing structure
- keep logic readable
- minimize unnecessary dependencies
- prioritize maintainability

### Do
- make UI data-driven
- extract repeated logic where useful
- add safe guards for empty/missing data
- keep naming clear and consistent
- ensure basic desktop and mobile usability

### Do not
- do a large framework rewrite without being asked
- hardcode massive duplicate content in HTML
- mix learning state with brittle DOM-only assumptions
- add flashy animation that hurts clarity
- turn the app into a long scrolling article page

---

## Backend/data engineering rules

When changing `init-courses-db` or related course data logic:

1. Preserve existing compatibility where reasonable
2. Expand structure carefully rather than destructively
3. Keep field naming consistent
4. Prefer explicit structure over nested ambiguous blobs
5. Make data easy for frontend rendering and future gamification

If a field is introduced, ensure it has a clear purpose in the UI or learning flow.

Do not add fields that are never consumed.

---

## What “done” means

A task is not done because the page looks better.

A task is done only if the learning product becomes more usable for a beginner.

A good implementation should usually satisfy most of the following:

- course data is rendered from the project data source
- chapter content is broken into smaller learning units when appropriate
- there is a visible learning path
- there is a current lesson
- there is a next recommended lesson
- progress is visible
- progress survives refresh
- quizzes support answer checking and explanation
- wrong answers can be reviewed or retried
- AI help exists in useful places
- chapter completion is meaningful
- the interface feels like a learning product, not a static info page

---

## QA checklist before finishing

Before considering work complete, check:

### Data
- Is the frontend actually using project course data?
- Are there any hidden hardcoded content blocks that should be data-driven?
- Are data fields named consistently?

### Functionality
- Does first load work?
- Does lesson navigation work?
- Does lesson completion work?
- Does unlock logic work?
- Does chapter completion work?
- Does quiz submission work?
- Does explanation display work?
- Does review work?
- Does AI help prompt copy work?
- Does refresh preserve state?

### Stability
- Any console errors?
- Any undefined/null risks?
- Any broken buttons?
- Any dead states?
- Any layout collapse on smaller screens?

### Product quality
- Does the user know what to do next?
- Is the UI reducing overwhelm?
- Does the product feel guided?
- Does the user get visible progress and completion feedback?

---

## Default task workflow for Codex

For substantial tasks in this repo, use this workflow unless the user explicitly asks otherwise:

1. Audit first
   - inspect current implementation
   - identify product gaps, bugs, and structural issues

2. Plan the minimum meaningful upgrade
   - prioritize P0 and high-value P1 changes
   - avoid unnecessary rewrites

3. Implement
   - keep the project working
   - keep changes scoped and understandable

4. Review your own changes
   - check for regressions
   - check beginner UX
   - check learning-product goals

5. Report clearly
   - what files changed
   - what behavior changed
   - what remains as future work

---

## Priority order for decision-making

When there is tradeoff, prefer in this order:

1. Correct learning flow
2. Beginner clarity
3. Data-driven structure
4. Functional stability
5. Progress persistence
6. Maintainability
7. Visual polish

Do not sacrifice learning clarity for flashy UI.

---

## Current course intent

The current course is about teaching beginners how to use AI to independently create short-form video content.

The fixed high-level chapters are:

1. 定位账号与内容方向
2. AI 快速找爆款选题
3. AI 生成短视频脚本
4. AI 生成口播和字幕
5. AI 做镜头拆解和粗剪流程
6. AI 做标题、封面、发布文案
7. 完整工作流复盘与提效方案

When extending content, keep all additions aligned with this journey:
- account positioning
- topic discovery
- script writing
- voice/subtitles
- rough cut
- packaging/publishing
- end-to-end workflow mastery

The final learner outcome should remain:
the learner can independently produce and publish a complete AI-assisted short video.

---

## Reporting format after code changes

After finishing a meaningful task, report briefly:

1. Files changed
2. Main behavior added/updated
3. Any data structure changes
4. Any new state persistence logic
5. Any remaining known gaps or next recommended improvements