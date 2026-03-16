# PLANS.md

This file defines the planning workflow for making changes to this project.

Before implementing significant changes, Codex should create a clear plan following the structure defined here.

Do not jump directly into coding large changes without planning.

This project prioritizes **learning product design**, not just UI changes.

---

# Project goal

This repository implements a beginner-friendly learning product that teaches users how to use AI tools to produce short-form videos.

The experience should resemble learning products like Duolingo:

- step-by-step learning
- small lessons
- clear progress
- unlocking next steps
- quick feedback
- task completion
- AI tutor assistance

The end goal for learners:

A beginner should be able to independently produce and publish a short AI-assisted video after completing the course.

---

# Core architecture assumptions

Course data source:
- `init-courses-db`

Frontend entry:
- `index.html`

The UI must render course data dynamically instead of relying on large hardcoded HTML content blocks.

---

# Planning workflow

Before implementing changes, always perform these steps:

1. Repository scan
2. Problem identification
3. Solution proposal
4. Implementation plan
5. Risk assessment
6. Acceptance criteria

Then proceed with implementation.

---

# Planning template

When starting a task, create a section in this document using the template below.

---

## Plan: [Feature name]

### 1. Goal

Describe the user-facing goal of this change.

Example:

Improve the learning experience by breaking chapters into lesson-sized tasks and enabling progress tracking.

---

### 2. Current state

Explain how the feature currently works.

Include:

- where logic lives
- how data flows
- current UX limitations

Example:

Chapters currently render as static content blocks inside index.html without lesson-level navigation.

---

### 3. Problems identified

List issues discovered during analysis.

Example:

- no lesson structure
- no progress tracking
- no unlock logic
- large cognitive overload
- user cannot tell what to do next

---

### 4. Proposed solution

Describe the architecture-level solution.

Example:

Introduce lesson-level navigation driven by course data.

Key components:
- lesson list per chapter
- progress tracking
- unlock logic
- lesson completion triggers

---

### 5. Data model changes (if needed)

List required changes to the course data.

Example:

Add lesson objects to chapter structure.

Example schema:
lesson:
id
chapterId
order
title
objective
type
content
estimatedMinutes
task
quiz
aiHelp
checkpoint
---

### 6. Frontend changes

List UI components that must change.

Example:

New components:
- lesson map
- lesson panel
- quiz interaction
- AI help block
- progress indicator

Modified components:
- chapter navigation
- learning flow controller

---

### 7. State management

Explain how user progress is tracked.

Example:

Use localStorage for:

- completedLessons
- currentLesson
- quizResults
- reviewQueue

State must persist after page refresh.

---

### 8. Edge cases

List potential problems.

Example:

- corrupted localStorage
- missing lesson data
- empty quiz arrays
- incomplete chapters

Handle gracefully.

---

### 9. Acceptance criteria

Define when the task is complete.

Example:

- user sees lesson list
- lessons unlock sequentially
- progress persists
- quizzes provide feedback
- AI help prompts visible
- no console errors

---

### 10. Implementation steps

Break work into concrete tasks.

Example:

1. extend course data model
2. update init-courses-db
3. create lesson renderer
4. add lesson navigation
5. implement progress tracking
6. implement quiz evaluation
7. add AI help module
8. test persistence
9. UI refinement

---

### 11. Post-implementation review

After implementing:

Check:

- console errors
- progress persistence
- lesson navigation

---

## Plan: 地图奖励节点与任务卡学习页

### 1. Goal

把课程地图进一步强化成游戏化闯关板，并把 lesson 学习页收成更像单任务游戏卡的界面。

### 2. Current state

- 地图已经是按钮式章节入口，但奖励反馈还偏弱
- lesson 页仍然带有明显课程表单感
- 线上旧课程数据可能缺少 `chapter.mapNodes`

### 3. Problems identified

- 第一关在旧数据下可能找不到节点
- 左侧 `学习` 在无活动节点时缺少稳定 fallback
- 地图缺少宝箱 / checkpoint / 终点奖杯等显式奖励反馈
- lesson 页信息密度仍然偏高

### 4. Proposed solution

- 增加运行时节点兜底，把旧 `steps` 自动转换成可进入节点
- 在地图加入宝箱 / checkpoint / 终点奖杯视觉反馈
- 把 lesson 主体改成任务卡、行动步骤、通关挑战三段式

### 5. Acceptance criteria

- 第一关可点击进入
- 左侧 `学习` 一定能跳到当前可学内容
- 地图有更强的奖励反馈
- lesson 页比之前更像单任务任务卡
- mobile layout
- quiz functionality
- AI help usability

---

# Planning rules

Always follow these rules:

### Plan before coding

For any change affecting:

- course structure
- learning flow
- navigation
- progress logic
- data structure

write a plan first.

---

### Prefer minimal safe change

Avoid large rewrites unless required.

Iterate in small improvements.

---

### Maintain beginner clarity

Never add complexity that harms usability.

Prefer guided flows.

---

### Preserve data-driven design

Avoid embedding course logic directly in HTML.

Use structured course data whenever possible.

---

# Prioritization

When deciding what to improve first, follow this order:

1. Learning flow clarity
2. Beginner usability
3. Progress visibility
4. Lesson completion feedback
5. Data structure consistency
6. Stability and error prevention
7. UI polish

---

# Example planning areas

Common areas requiring planning:

- lesson navigation
- quiz system
- review system
- progress tracking
- chapter checkpoints
- AI tutor integration
- learning path map
- mobile UX improvements

---

# When not to create a plan

A plan is not necessary for:

- small style changes
- fixing typos
- tiny UI adjustments
- minor bug fixes

But if the change affects learning flow or data structure, planning is required.

---

# Expected workflow

For significant tasks:

1. Read AGENTS.md
2. Scan repository
3. Write plan using template
4. Implement solution
5. Perform review
6. Report changes clearly

---

## Plan: Skill Map Data Model Upgrade

### 1. Goal

Upgrade the current chapter-oriented course seed into a skill-map learning model that can support multiple AI skill domains while preserving compatibility with the existing lightweight frontend and laf function interfaces.

---

### 2. Current state

Current course data is generated in `backend/functions/init-couses-db.js`.

The restored implementation still centers around:
- one main course
- `steps[]`
- per-step content blocks
- step quiz / checkpoint / readings

This works for a single guided course, but it does not represent:
- multiple AI skills
- map nodes
- skill-level outcomes
- unlockable learning maps

Current frontend and `get-courses` still expect course-like objects, so compatibility must be preserved.

---

### 3. Problems identified

- data model is still course/step heavy
- no explicit skill domain structure
- no map node abstraction
- no reusable schema for multiple AI skills
- current seed is hard to extend into a product-wide skill tree
- existing frontend would break if `steps` disappeared

---

### 4. Proposed solution

Expand the seed model rather than replacing it.

For each AI skill, store:
- skill metadata
- skill-level outcomes
- `mapNodes[]`
- compatibility `steps[]`

Treat each current course document as a skill document so existing laf APIs remain usable.

Add multiple skill records:
- AI视频剪辑
- AI数字人
- AI PPT制作
- AI App开发
- AI 游戏开发

Use helper builders to keep the seed data structured and data-driven.

---

### 5. Data model changes

Each skill document should include:

- id
- title
- subtitle
- icon
- marketValue
- finalProject
- difficulty
- suitableFor
- learningOutcome
- mapNodes

Each `mapNode` should include:

- id
- order
- type
- title
- objective
- shortContent
- exercise
- quiz
- aiHelp
- unlockCondition
- reward
- checkpoint

Compatibility fields to preserve:

- steps
- finalGoal
- estimatedDuration
- freeStepCount
- existing quiz/checkpoint/readings shape where reasonable

---

### 6. Frontend changes

No large frontend rewrite in this phase.

Only ensure the current frontend can continue consuming:
- `title`
- `subtitle`
- `description`
- `steps`

Future frontend phases can directly use:
- `marketValue`
- `finalProject`
- `learningOutcome`
- `mapNodes`

---

### 7. State management

No major state model rewrite in this phase.

Keep current progress behavior working by preserving step compatibility.

Future phases should migrate progress from step-based state to:
- currentSkillId
- currentNodeId
- completedNodes
- reviewQueue

---

### 8. Edge cases

- old frontend expects `steps`
- existing `get-courses` reads `course.steps?.length`
- some skills may not yet have deep content parity with AI视频剪辑
- seed must not delete laf interfaces

---

### 9. Acceptance criteria

- multiple AI skills are seeded from `init-couses-db.js`
- each skill has `mapNodes[]`
- each skill still has compatible `steps[]`
- existing laf interfaces remain intact
- no syntax errors in seed file
- data is extendable for future skill-map frontend

---

### 10. Implementation steps

1. inspect current seed and compatibility requirements
2. define reusable helpers for skill and map node generation
3. create structured seed for AI视频剪辑
4. create additional skill seeds for AI数字人 / AI PPT / AI App / AI 游戏
5. derive compatibility `steps[]` from `mapNodes[]`
6. preserve existing top-level fields consumed by frontend
7. run syntax checks

---

### 11. Post-implementation review

Check:

- multiple skill docs exist
- current frontend list API can still read them
- `steps` compatibility remains present
- `mapNodes` and skill-level metadata exist
- no laf interface names changed

---

## Plan: Commercial AI Learning Product Frontend Upgrade

### 1. Goal

Upgrade the current single-course workshop page into a mature learning product frontend with:

- a clean commercial homepage
- skill hub
- skill map navigation
- lesson-driven AI learning flow
- progress, unlocks, review, AI tutor, and free/pro gating

AI video editing should be the first fully realized skill.

---

### 2. Current state

`frontend/index.html` is still largely structured like a course/workbench hybrid:

- course list in sidebar
- step-based lesson content
- code generation / deploy / chat centric workflow
- old state model centered on `currentStep`, `currentCode`, `chatLog`, and quiz pass state

This is not yet a true learning product:

- no skill hub
- no proper map view
- no lesson player
- no strong beginner guidance
- too much developer/workbench mental model

---

### 3. Problems identified

- current UI feels like a development studio, not a learning app
- step-centric content overload
- no durable `skill -> map -> lesson` UX
- weak free/pro gating experience
- no visible review center
- current state model is too tied to old workshop concepts
- AI tutor is not embedded as a learning companion

---

### 4. Proposed solution

Rewrite `frontend/index.html` as a single-page Vue learning app with three primary views:

- `home`
- `map`
- `lesson`

Preserve existing laf endpoints and use the upgraded backend skill-map data.

The new frontend should:

- render skill cards from backend list data
- open one skill into a structured chapter + lesson map
- drive the learner to the first available lesson
- enforce unlock logic
- persist local progress
- support review queue and wrong-answer retries
- support AI tutor prompts and simple tutor chat

---

### 5. Data model changes

No new backend interface names required in this phase.

Frontend should consume:

- `course.id`
- `course.title`
- `course.subtitle`
- `course.description`
- `course.marketValue`
- `course.finalProject`
- `course.difficulty`
- `course.learningOutcome`
- `course.freeStepCount`
- `course.chapters[]`
- `course.mapNodes[]`

Each chapter should render its own `mapNodes`.

---

### 6. Frontend changes

New major UI sections:

- commercial hero
- skill hub cards
- progress summary
- review panel
- map view
- lesson player
- AI tutor panel
- free/pro lock states

Old workshop-specific UI should be removed from the primary experience.

---

### 7. State management

Use `localStorage` per skill:

- currentSkillId
- currentNodeId
- completedNodeIds
- completedChapterIds
- taskAnswers
- quizSelections
- quizResults
- wrongAnswers
- reviewQueue

If user token exists, sync compatible progress to `sync-app`.

---

### 8. Edge cases

- no API base configured in local file mode
- missing skill detail
- empty chapters or nodes
- malformed quiz arrays
- localStorage corruption
- non-VIP users entering paid nodes
- first-time users with no progress

---

### 9. Acceptance criteria

- homepage feels like a clear commercial AI learning platform
- skills list renders from backend data
- AI视频剪辑 map is fully navigable
- lessons unlock sequentially
- free/pro gating is visible and enforced
- progress survives refresh
- wrong answers enter review queue
- AI tutor prompts are visible and copyable
- no laf endpoint names changed

---

### 10. Implementation steps

1. replace current workshop-oriented `index.html` UI with app shell
2. build API configuration and backend fetch helpers
3. build skill hub from `getList`
4. build skill detail loader from `get-courses`
5. normalize chapter + node structure for frontend use
6. implement map rendering and unlock logic
7. implement lesson player and completion flow
8. implement quiz feedback + review queue
9. implement free/pro node gating
10. implement local progress persistence and optional sync-app compatibility
11. add AI tutor panel using `chat-handler`
12. run review and regression checks

---

### 11. Post-implementation review

Check:

- skill list load
- AI视频剪辑 home to map to lesson path
- first-time learner guidance
- unlock behavior
- free/pro lock behavior
- review queue visibility
- local progress restore
- AI tutor prompt copy and tutor response
- no console errors

---

## Plan: AI视频剪辑成果页与 PRO 升级流

### 1. Goal

Add a production-like final results experience for the AI video editing skill and a clear PRO upgrade flow without breaking existing laf interface names.

---

### 2. Current state

The current frontend supports:
- home
- map
- lesson

There is visible free/pro gating, but no dedicated upgrade funnel and no final outcome page that turns progress into a commercial-looking learner result.

The current auth function exists as `auth-handler`, but it does not yet expose a clean VIP upgrade action for this new frontend.

---

### 3. Problems identified

- no dedicated results / portfolio view
- paywalled nodes only show a banner message
- no explicit upgrade modal or upgrade CTA
- no clear learner-facing summary of what has been completed
- no milestone packaging for the first skill

---

### 4. Proposed solution

Keep the single-page structure and add:

- `results` view
- upgrade modal
- derived milestone summaries from skill progress
- compatible `upgradeVip` action in `auth-handler`

The results page should turn chapter completion into visible outputs, readiness, and next steps.

---

### 5. Data model changes (if needed)

No breaking backend data model changes required.

Frontend derives result milestones from:
- skill metadata
- chapters
- completedChapterIds
- completedNodeIds
- taskAnswers

Backend auth adds:
- `upgradeVip` action

---

### 6. Frontend changes

New components:
- results nav entry
- results page
- upgrade modal
- PRO CTA buttons

Modified components:
- home hero / CTA area
- map paywall behavior
- lesson completion footer / sidebar

---

### 7. State management

Add local UI state for:
- `showUpgradeModal`
- `upgradeSource`
- `pendingUpgradeNodeId`
- `isUpgradingPro`

Persist upgraded user info in localStorage when PRO is activated.

---

### 8. Edge cases

- guest user without token
- no auth endpoint configured
- upgrade requested from a locked paywalled node
- results page opened before any progress exists

---

### 9. Acceptance criteria

- user can open a dedicated AI视频剪辑成果页
- results page clearly shows progress, milestones, and final project readiness
- clicking a PRO node opens upgrade flow instead of only showing a banner
- upgrading updates local user state and unlocks paid nodes
- existing laf function names remain unchanged

---

### 10. Implementation steps

1. add results view and derived summary logic
2. add PRO upgrade modal and CTA entry points
3. extend `auth-handler` with compatible `upgradeVip`
4. wire local + cloud upgrade handling
5. run syntax and regression checks

---

### 11. Post-implementation review

Check:

- results view loads from real skill progress
- upgrade modal opens from paywalled nodes
- PRO activation updates UI state
- results page remains usable for incomplete learners
- no breakage to existing home/map/lesson flows

---

## Plan: 极简白色首页与地图闯关 UI 重构

### 1. Goal

Refine the current learning app UI into a cleaner, lighter, enterprise-style dashboard for the homepage and a clearer Duolingo-inspired map view for course entry.

---

### 2. Current state

The app already supports home, map, lesson, and results views, but the visual language is still too dense and dark. The homepage contains too many panels at once, and the map view does not yet feel like a playful step-by-step game map.

---

### 3. Problems identified

- homepage has too many titles and competing cards
- information hierarchy is still heavy
- sidebar/header still feel like a developer product shell
- map page is still a content grid, not a memorable game-map experience
- user wants a lighter, cleaner, more enterprise-style visual shell

---

### 4. Proposed solution

Keep the existing single-page architecture and learning logic, but redesign the presentation layer:

- make the outer shell and homepage light / white
- simplify homepage card count and copy density
- use a cleaner left nav + top header pattern
- redesign the map view into a dedicated game-board style path with zig-zag nodes and chapter summary
- keep lesson logic intact for now, with follow-up refinement later

---

### 5. Data model changes (if needed)

No backend data model changes required.

This phase is presentation-first and should continue consuming the current skill / chapter / node structure.

---

### 6. Frontend changes

New / updated visual structures:
- light app shell
- simplified homepage dashboard
- cleaner nav and profile header
- dark map board inside a light page shell
- stronger node state visuals for current / completed / locked / PRO

---

### 7. State management

No major state logic rewrite.

Existing state for:
- current skill
- current node
- completed nodes
- review queue
- PRO gating

must remain intact.

---

### 8. Edge cases

- home must still work when no skill data loads
- map must still render if only one chapter exists
- node unlock / PRO lock must remain functional after UI rewrite
- light background must not break contrast on status text

---

### 9. Acceptance criteria

- homepage looks substantially lighter and simpler
- left sidebar + top right avatar feel more like a mature product dashboard
- homepage no longer feels overloaded
- map view clearly looks like a learning path, not just a list of content blocks
- node states remain visible and interactive
- existing learning logic still works

---

### 10. Implementation steps

1. refine shell layout and homepage hierarchy
2. simplify homepage cards and copy density
3. redesign map page into a game-board style path
4. preserve node state and click logic
5. run syntax checks

---

### 11. Post-implementation review

Check:
- homepage visual hierarchy
- map clarity and progression feel
- sidebar/header polish
- no regressions in view switching
- no regressions in unlock / PRO gating

---

## Plan: 课程选择中心与纯按钮闯关地图

### 1. Goal

把当前首页和地图页进一步收束成更像学习产品的两层入口：

- 首页 = 简洁课程选择中心
- 地图 = 纯按钮式章节闯关路径

用户先选技能，再进入该技能独立地图，不再让说明卡和辅助面板干扰主要路径。

---

### 2. Current state

当前前端已经支持多技能、地图、lesson 和成果页。

但首页仍然保留了较多说明型卡片，地图页右侧还有推荐、解锁说明等辅助卡，导致用户主视线不够集中。

虽然已经有章节按钮，但地图页仍像“地图 + 信息面板”的混合页，而不是纯闯关舞台。

---

### 3. Problems identified

- 首页信息密度依旧偏高
- 技能选择入口还不够像主功能
- 地图页右侧说明卡分散注意力
- 闯关地图不够“只有按钮和路径”
- 当前体验还不够像“先选课，再闯关”的学习产品

---

### 4. Proposed solution

保留现有单页架构和多技能数据结构，只压缩视图层：

- 首页只保留欢迎区、课程选择区、最少必要的当前进度
- 地图页只保留标题、章节进度和闯关路径
- 每个章节一个大按钮
- 点击按钮直接进入该章节的第一个可学习节点
- 其他说明信息移除或压缩进极小状态条

---

### 5. Data model changes (if needed)

不需要新增后端字段。

继续使用：
- `skillList`
- `activeSkill`
- `chapters`
- `mapNodes`
- `freeStepCount`
- 现有 progress state

---

### 6. Frontend changes

首页：
- 删除冗余统计卡和说明卡
- 突出课程卡片
- 明确“选择你要学习的课程”

地图页：
- 删除右侧说明卡
- 删除多余说明模块
- 只保留纯按钮式章节路径和极少量顶部状态
- 路径更强调逐章推进和锁定状态

---

### 7. State management

保留现有：
- `activeSkillId`
- `focusedChapterId`
- `activeNodeId`
- `completedNodeIds`
- `completedChapterIds`

无需新增复杂状态。

---

### 8. Edge cases

- 无技能数据时首页仍要有空状态
- 某技能没有章节时地图页要有空状态
- 免费 / PRO 锁定逻辑不能丢
- 当前技能切换后地图和 lesson 仍要同步

---

### 9. Acceptance criteria

- 首页显著更简洁
- 用户能直接从首页选课程
- 每门课程进入独立地图
- 地图页只剩按钮式章节路径为主
- 章节锁定 / 当前 / 已完成 / PRO 状态清晰
- 无 console 错误

---

### 10. Implementation steps

1. 精简首页结构
2. 强化技能卡片入口
3. 删除地图页右侧说明区
4. 收紧地图页为单舞台按钮路径
5. 检查章节点击和课程切换逻辑
6. 做语法检查

---

### 11. Post-implementation review

Check:
- 首页是否更像课程选择中心
- 地图是否只剩闯关主路径
- 多技能切换是否正常
- 当前章节点击进入是否正常
- 空状态是否安全
