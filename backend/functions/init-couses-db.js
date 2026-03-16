import cloud from '@lafjs/cloud'

const makeQuiz = (question, choices, answer, explanation) => ({
  question,
  choices,
  options: choices,
  answer,
  explanation
})

const makeExercise = (title, instructions, expectedOutput, selfCheckCriteria = []) => ({
  title,
  instructions,
  expectedOutput,
  selfCheckCriteria
})

const makeAiHelp = (scenario, howAIHelps, samplePrompt, fallbackTip) => ({
  scenario,
  howAIHelps,
  samplePrompt,
  fallbackTip
})

const makeCheckpoint = (title, requirement, completionHint) => ({
  title,
  requirement,
  completionHint
})

const makeReading = (title, type, summary, url = '') => ({
  title,
  type,
  summary,
  url
})

const makeNode = (config) => ({
  quiz: null,
  aiHelp: [],
  readings: [],
  reward: {},
  reviewContent: '',
  ...config
})

const legacyContent = (skill, chapter, node) => `
  <div style="display:flex;flex-direction:column;gap:14px;padding:18px;border-radius:24px;border:1px solid rgba(96,165,250,0.18);background:linear-gradient(180deg,rgba(12,18,32,0.95),rgba(8,12,24,0.98));color:#e2e8f0;">
    <div style="display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;background:rgba(59,130,246,0.12);color:#bfdbfe;font-size:12px;font-weight:700;">${skill.title}</div>
    <h3 style="margin:0;font-size:28px;font-weight:900;color:#fff;">${node.title}</h3>
    <p style="margin:0;font-size:14px;line-height:1.8;color:#cbd5e1;">${node.objective}</p>
    <div style="padding:14px 16px;border-radius:18px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.14);">
      <div style="font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#94a3b8;">章节</div>
      <div style="margin-top:8px;font-size:16px;color:#fff;font-weight:700;">${chapter.title}</div>
      <div style="margin-top:8px;font-size:14px;line-height:1.8;color:#cbd5e1;">${node.shortContent}</div>
    </div>
  </div>
`

const toLegacyStep = (skill, chapter, node, index) => ({
  id: node.id,
  title: node.title,
  subtitle: chapter.title,
  description: node.shortContent,
  chapterNumber: chapter.order,
  estimatedTime: `${node.estimatedMinutes} 分钟`,
  content: legacyContent(skill, chapter, node),
  readings: (node.readings || []).map((item) => ({ title: item.title, url: item.url || '', note: item.summary || '' })),
  guidedBuild: node.exercise?.instructions || [node.objective],
  checkpoint: [
    node.checkpoint?.requirement || '完成当前节点任务',
    ...(node.exercise?.selfCheckCriteria || []),
    node.checkpoint?.completionHint || '确认你已经拿到本节输出'
  ],
  deliverable: node.exercise?.expectedOutput || node.reward?.description || '完成当前节点',
  quiz: node.quiz || makeQuiz(
    `完成「${node.title}」后，下一步最应该做什么？`,
    ['继续进入下一个节点', '直接跳过不练', '等全部学完再做'],
    '继续进入下一个节点',
    'AILab 的学习方式是小步推进，完成一节就推进下一节。'
  ),
  promptTemplate: (node.aiHelp || []).map((item) => item.samplePrompt).filter(Boolean),
  fallbackPrompt: (node.aiHelp || []).map((item) => item.fallbackTip).filter(Boolean),
  repairPrompt: [`请围绕「${node.title}」帮我把这一步补完整。`],
  missionInput: node.exercise?.instructions?.[0] || node.objective,
  missionOutput: node.exercise?.expectedOutput || node.reward?.description || '完成当前节点',
  validation: {
    version: 1,
    passMessage: `已完成第 ${index + 1} 个学习节点，可以进入下一步。`,
    failTitle: '请先完成当前节点任务再继续。'
  }
})

const buildSkill = (definition) => {
  const chapters = definition.chapters.map((chapter, chapterIndex) => {
    const mapNodes = chapter.mapNodes.map((node, nodeIndex) => makeNode({
      ...node,
      id: node.id || `${definition.id}-${chapter.id}-${nodeIndex + 1}`,
      order: node.order || nodeIndex + 1,
      chapterId: chapter.id
    }))

    return {
      id: chapter.id,
      title: chapter.title,
      subtitle: chapter.subtitle || '',
      description: chapter.description,
      order: chapter.order || chapterIndex + 1,
      estimatedTime: chapter.estimatedTime,
      unlockRule: chapter.unlockRule || {
        type: chapterIndex === 0 ? 'immediate' : 'previous-chapter',
        message: chapterIndex === 0 ? '首次进入即可开始' : '完成上一章 checkpoint 后解锁'
      },
      completionRule: chapter.completionRule || {
        type: 'checkpoint',
        message: '完成本章 checkpoint 节点即视为通关'
      },
      chapterOutcome: chapter.chapterOutcome,
      readings: chapter.readings || [],
      mapNodes
    }
  })

  const mapNodes = chapters.flatMap((chapter) =>
    chapter.mapNodes.map((node) => ({
      ...node,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      chapterOrder: chapter.order
    }))
  )

  return {
    _id: definition.id,
    id: definition.id,
    platformId: 'ailab',
    platformType: 'ai-skill-platform',
    entityType: 'skill',
    trackType: 'skill-map',
    skillType: definition.skillType || 'commercial-ai-skill',
    category: definition.category || 'content',
    title: definition.title,
    subtitle: definition.subtitle,
    description: definition.description,
    icon: definition.icon,
    marketValue: definition.marketValue,
    capabilityOutcome: definition.capabilityOutcome || definition.learningOutcome,
    finalProject: definition.finalProject,
    projectResult: definition.projectResult || definition.finalProject,
    difficulty: definition.difficulty,
    suitableFor: definition.suitableFor,
    learningOutcome: definition.learningOutcome,
    resultPromise: definition.resultPromise || definition.learningOutcome,
    outcomeChecklist: definition.outcomeChecklist || [],
    finalDeliverables: definition.finalDeliverables || [],
    stageResults: definition.stageResults || [],
    finalOutcome: definition.finalProject,
    estimatedDuration: definition.estimatedDuration,
    estimatedMinutes: definition.estimatedMinutes || 120,
    finalGoal: definition.learningOutcome,
    entryLabel: definition.entryLabel || '进入学习',
    isPro: !!definition.isPro,
    freeStepCount: definition.freeStepCount || 3,
    supportedNodeTypes: ['intro', 'concept', 'guided practice', 'mini quiz', 'project task', 'checkpoint', 'review'],
    engineHints: {
      validationMode: 'skill-map',
      stripCommentsBeforeValidate: true,
      preferRepairOverRewrite: true,
      rescueAfter: 2
    },
    chapters,
    mapNodes,
    nodeCount: mapNodes.length,
    steps: mapNodes.map((node, index) => {
      const chapter = chapters.find((item) => item.id === node.chapterId)
      return toLegacyStep(definition, chapter, node, index)
    })
  }
}

const aiEditingSkill = buildSkill({
  id: 'ai-editing-camp',
  category: 'video',
  skillType: 'commercial-ai-skill',
  title: 'AI视频剪辑',
  subtitle: '从不会剪，到能独立做出可发布的 AI 短视频',
  description: '给零基础用户设计的商业 AI 视频剪辑训练路径。你会按地图一步步完成选题、脚本、口播字幕、粗剪、包装和发布，并最终拿到 3 条可展示作品。',
  icon: '剪',
  marketValue: '适合短视频创作者、电商运营、知识博主和自由职业者，直接提升内容产出速度与商业表达能力。',
  capabilityOutcome: '能够独立完成短视频账号从选题、脚本、剪辑到发布的完整商业工作流。',
  finalProject: '独立完成 3 条 AI 辅助短视频，并整理成一套可复用的内容工作流。',
  projectResult: '3 条可展示的 AI 短视频作品 + 一套可复用的视频生产流程。',
  entryLabel: '进入视频剪辑路线',
  difficulty: 'beginner',
  suitableFor: ['零基础创作者', '短视频运营', '想做个人品牌的人'],
  learningOutcome: '学完后能够独立完成账号定位、选题库、脚本、配音字幕、粗剪、标题封面、发布文案与复盘。',
  resultPromise: '学完后，你将能够独立用 AI 完成一个短视频账号从选题、脚本、口播字幕、粗剪到发布的完整流程，并稳定做出可展示作品。',
  outcomeChecklist: [
    '能独立确定账号方向和目标观众，不再盲目拍内容。',
    '能用 AI 批量生成并筛选选题，建立自己的选题库。',
    '能用 AI 写出可拍的短视频脚本，而不是只会堆提示词。',
    '能生成口播与字幕素材，并推进到镜头表和粗剪。',
    '能完成标题、封面、发布文案，真正把内容推到可发布状态。',
    '能独立做出至少 1 条完整短视频，并最终形成 3 条可展示作品。'
  ],
  finalDeliverables: [
    '1 份账号定位表',
    '1 份可持续更新的选题库',
    '3 个可拍脚本',
    '1 套口播与字幕素材',
    '1 条粗剪样片',
    '1 套标题/封面/发布文案',
    '3 条完整 AI 辅助短视频作品',
    '1 份个人 AI 视频工作流手册'
  ],
  stageResults: [
    {
      id: 'stage-1',
      title: '阶段一：确定内容方向',
      description: '把“我要做视频”变成清楚的账号定位和选题方向。',
      output: '账号定位表 + 20 个以上选题候选',
      deliverables: ['账号定位表', '赛道判断记录', '20 个以上选题库'],
      chapters: ['chapter-1-positioning', 'chapter-2-topics']
    },
    {
      id: 'stage-2',
      title: '阶段二：做出可拍素材',
      description: '把选题推进成脚本、口播字幕、镜头表和粗剪版本。',
      output: '3 个脚本 + 字幕音频方案 + 镜头表 + 1 条粗剪版',
      deliverables: ['3 个脚本', '口播与字幕方案', '镜头表', '1 条粗剪版'],
      chapters: ['chapter-3-script', 'chapter-4-voice-subtitles', 'chapter-5-rough-cut']
    },
    {
      id: 'stage-3',
      title: '阶段三：完成发布与复盘',
      description: '把视频包装到可发布状态，并整理成可复用工作流。',
      output: '发布包装包 + 3 条成品视频 + 工作流手册',
      deliverables: ['标题 / 封面 / 发布文案', '3 条完整成品视频', '工作流手册'],
      chapters: ['chapter-6-packaging', 'chapter-7-workflow']
    }
  ],
  estimatedDuration: '7 章 / 30 个节点',
  freeStepCount: 6,
  chapters: [
    {
      id: 'chapter-1-positioning',
      title: 'Chapter 1：定位账号与内容方向',
      description: '先解决“做什么、给谁看、为什么值得做”，避免零基础用户一上来就盲目剪视频。',
      estimatedTime: '25 分钟',
      chapterOutcome: '完成一份账号定位表：账号名称、内容方向、目标观众、内容模型。',
      readings: [
        makeReading('如何找到短视频赛道', 'article', '从兴趣、需求和供给三个角度判断内容方向是否值得做。'),
        makeReading('短视频内容结构', 'guide', '理解 Hook - Content - Payoff 结构。')
      ],
      mapNodes: [
        makeNode({
          type: 'intro',
          title: '为什么先定方向再开始剪',
          objective: '理解零基础用户最容易踩的第一个坑：没有方向就开始做内容。',
          shortContent: '先不要碰软件，而是先弄清楚账号为什么存在、做给谁看、要带来什么价值。',
          estimatedMinutes: 4,
          exercise: makeExercise('记录学习起点', ['写下你想做短视频的原因。', '写下你现在最想解决的剪辑问题。'], '一份学习起点记录', ['能说清楚你为什么想学 AI 视频剪辑']),
          aiHelp: [makeAiHelp('我不知道自己学这个最后能做什么', 'AI 可以先帮你把整条学习路径翻译成零基础能理解的工作成果。', '请用零基础能听懂的话告诉我：学完 AI 视频剪辑后，我能独立完成哪些具体工作？', '先想清楚终点，再开始行动。')],
          unlockCondition: '默认解锁',
          reward: { title: '开始节点完成', description: '你已经知道这条技能路径最终会带你做出什么。' },
          checkpoint: makeCheckpoint('理解学习目标', '写下你的学习起点和目标', '越具体，后面越容易坚持')
        }),
        makeNode({
          type: 'concept',
          title: '看懂内容赛道和目标受众',
          objective: '理解赛道、受众、内容模型三者如何决定账号方向。',
          shortContent: '常见赛道包括知识类、娱乐类、剧情类、解说类、带货类。你不需要一开始做很宽，而是找到一个可持续的小切口。',
          estimatedMinutes: 6,
          exercise: makeExercise('圈定你的赛道', ['从知识类、娱乐类、剧情类、解说类、带货类中选出你最接近的 2 个赛道。', '为每个赛道写出目标观众是谁。'], '候选赛道和目标观众清单', ['每个赛道都写清楚“谁会看”']),
          quiz: makeQuiz('为什么一开始不建议把内容方向做得太宽？', ['因为内容越多越难剪', '因为太宽会导致目标观众不清晰', '因为平台不允许做宽内容'], '因为太宽会导致目标观众不清晰', '零基础做内容最怕什么都想做，结果没有明确受众，内容很难积累。'),
          aiHelp: [makeAiHelp('我完全不知道该选哪个赛道', 'AI 可以根据你的兴趣、时间、技能和设备，先给你 3 个更合适的方向。', '我想做一个短视频账号。我的兴趣是：___；我每天能投入的时间是：___；我现在的技能是：___；我能用的设备是：___。请帮我分析适合我的 3 个短视频赛道，并给出优缺点。', '先选一个能持续更新的小方向，不要一开始做大而全。')],
          unlockCondition: '完成上一节点',
          reward: { title: '赛道认知建立', description: '你已经知道账号方向不是凭感觉，而是由赛道和受众共同决定。' },
          checkpoint: makeCheckpoint('完成赛道选择', '写出 2 个候选赛道和对应目标观众', '至少有一个候选方向是你愿意连续做 10 条内容的')
        }),
        makeNode({
          type: 'guided practice',
          title: '用 AI 帮你做赛道分析',
          objective: '把“兴趣”变成可执行的赛道方向。',
          shortContent: '零基础用户最容易卡在“我什么都想做”。这一节要用 AI 帮你筛出最适合开始的 3 个方向。',
          estimatedMinutes: 7,
          exercise: makeExercise('生成 3 个适合你的短视频赛道', ['把你的兴趣、时间、技能、设备输入给 AI。', '让 AI 输出 3 个适合做的赛道，并分析优缺点。', '从中选出一个你最想先做的方向。'], '3 个赛道候选 + 1 个主方向', ['输出里包含赛道名称、优点、缺点、适配原因']),
          aiHelp: [
            makeAiHelp('我不知道怎么把自己的情况说清楚', 'AI 可以先帮你整理一版“我的情况说明”，再开始分析赛道。', '请帮我把下面这些零散信息整理成一个清晰的账号起点介绍：兴趣___；时间___；技能___；设备___。', '先把输入讲清楚，AI 给出的建议会更准确。'),
            makeAiHelp('AI 给的赛道太泛了', '可以继续追问，让 AI 缩窄到更具体、更能执行的小切口。', '请把上面的 3 个赛道都缩窄成更适合零基础新账号起步的小方向，并给我每个方向的第一条视频建议。', '不要接受太泛的答案，继续追问到能马上开做。')
          ],
          unlockCondition: '完成上一节点',
          reward: { title: '方向初选完成', description: '你已经有了 1 个可开始的账号主方向。' },
          checkpoint: makeCheckpoint('拿到 3 个赛道分析结果', '输出中必须有优缺点和适配原因', '如果结果太泛，继续让 AI 缩窄方向')
        }),
        makeNode({
          type: 'project task',
          title: '提交你的账号定位表',
          objective: '产出本章第一个真正可复用的成果。',
          shortContent: '把前面的信息整理成一份清晰的账号定位表，后面所有选题和脚本都会基于它继续往下走。',
          estimatedMinutes: 5,
          exercise: makeExercise('完成账号定位表', ['写出账号名称。', '写出内容方向。', '写出目标观众。', '写出内容模型：Hook - Content - Payoff。'], '账号定位表', ['包含账号名称、内容方向、目标观众、内容模型']),
          aiHelp: [makeAiHelp('我写出来的定位很空', 'AI 可以把抽象定位改成更像真实账号简介的版本。', '请把这份账号定位表改得更具体、更像一个真实能运营的短视频账号，并指出哪里太空泛：___', '如果一句话适用于任何账号，它就还不够具体。')],
          unlockCondition: '完成上一节点',
          reward: { title: '账号定位表完成', description: '你拿到了后续整条路径都会反复使用的第一份成果。' },
          checkpoint: makeCheckpoint('本章成果完成', '提交完整账号定位表', '定位表越清楚，后续选题越快')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 1 通关确认',
          objective: '确认你已经知道该做什么内容、做给谁看，以及为什么要这么做。',
          shortContent: '只要这一节通过，下一章的爆款选题路径就会解锁。',
          estimatedMinutes: 3,
          exercise: makeExercise('确认本章学习成果', ['复述你的账号定位。', '说清楚你的目标观众。', '说明为什么你没有把方向做得太宽。'], 'Chapter 1 通关说明', ['能清楚复述自己的账号定位']),
          quiz: makeQuiz('短视频内容结构 Hook - Content - Payoff 中，Hook 的作用是什么？', ['开头吸引注意力', '中间补充信息', '最后做总结'], '开头吸引注意力', '短视频前几秒决定别人会不会继续看，所以 Hook 是第一抓手。'),
          aiHelp: [makeAiHelp('我还是不确定自己的方向对不对', 'AI 可以从竞争度、播放量、更新频率三个角度，帮你做最后一轮校正。', '请根据竞争度、播放量、更新频率，帮我判断这个账号方向是否值得做：___', '先拿到一个可做的方向，比一开始就追求最完美更重要。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'Chapter 1 已通关', description: '下一章将开始搭建你的爆款选题库。' },
          checkpoint: makeCheckpoint('通过 Chapter 1', '账号定位表完成且小测通过', '你已经可以进入选题阶段')
        })
      ]
    },
    {
      id: 'chapter-2-topics',
      title: 'Chapter 2：AI 快速找爆款选题',
      description: '把账号方向变成能持续更新的选题库，建立“今天拍什么”的稳定来源。',
      estimatedTime: '28 分钟',
      chapterOutcome: '完成一个至少 20 个可用选题的选题库。',
      readings: [
        makeReading('短视频爆款标题分析', 'article', '理解痛点、结果、对比和好奇心如何组合成选题吸引力。'),
        makeReading('MrBeast 内容策略', 'case study', '理解如何从用户注意力角度设计内容主题。')
      ],
      mapNodes: [
        makeNode({
          type: 'intro',
          title: '理解什么是好选题',
          objective: '知道不是“想到什么拍什么”，而是要做可复制、有需求、能连续输出的选题。',
          shortContent: '好选题的核心通常是“痛点 + 结果”，既让人觉得和自己有关，又能看到具体收益。',
          estimatedMinutes: 4,
          exercise: makeExercise('识别好选题', ['写下你最近刷到过的 3 个让你停下来的短视频主题。', '判断它们分别击中了什么痛点和结果。'], '3 个主题拆解', ['每个主题都能拆出痛点和结果']),
          aiHelp: [makeAiHelp('我分不清什么叫好选题', 'AI 可以把一个普通主题和一个更有传播力的主题做对比讲给你听。', '请对比解释“普通选题”和“更容易传播的短视频选题”有什么区别，并给我 3 组例子。', '如果一个选题没有明确痛点或结果，通常就不够强。')],
          unlockCondition: '完成上一章 checkpoint',
          reward: { title: '选题判断标准建立', description: '你开始知道什么样的主题更值得做。' },
          checkpoint: makeCheckpoint('理解好选题标准', '能说出痛点 + 结果的基本公式', '先会判断，后面生成才有意义')
        }),
        makeNode({
          type: 'concept',
          title: '掌握爆款选题来源',
          objective: '学会从平台搜索、评论区、热点和 AI 生成四个渠道找选题。',
          shortContent: '零基础最常见的问题不是没有工具，而是不知道题从哪来。你要建立自己的选题来源系统。',
          estimatedMinutes: 5,
          exercise: makeExercise('建立选题来源清单', ['分别写下平台搜索、评论区、热点、AI 生成这四个来源你准备怎么用。'], '选题来源清单', ['清单里至少写出 4 个来源和各自用途']),
          quiz: makeQuiz('下面哪个条件最能帮助选题持续更新？', ['一次只能拍一条', '选题可复制且可连续', '全都靠热点'], '选题可复制且可连续', '可复制、可连续、有需求，才能真正撑起稳定更新。'),
          aiHelp: [makeAiHelp('我只会刷平台，不会系统找题', 'AI 可以帮你把“刷到的线索”整理成可延展的主题池。', '下面是我最近刷到的 10 个短视频方向，请帮我整理成可以持续更新的 3 个选题方向：___', '先建立主题池，再细分成具体选题。')],
          unlockCondition: '完成上一节点',
          reward: { title: '选题来源清单完成', description: '你已经知道今天的题可以从哪里来。' },
          checkpoint: makeCheckpoint('列出 4 类来源', '写出每类来源怎么找题', '不要只依赖一个来源')
        }),
        makeNode({
          type: 'guided practice',
          title: '用 AI 生成 50 个选题',
          objective: '学会一次性让 AI 帮你建立初始选题库。',
          shortContent: '这一节要先生成大量候选，再筛选，而不是一开始就纠结完美题目。',
          estimatedMinutes: 7,
          exercise: makeExercise('生成第一版选题库', ['把你的账号方向输入给 AI。', '让 AI 一次生成 50 个短视频选题。', '要求主题吸引人、适合短视频、可连续扩展。'], '50 个候选选题', ['输出数量足够', '主题和账号方向一致', '每个选题足够具体']),
          aiHelp: [makeAiHelp('AI 生成的选题太普通', '你可以继续追问，让 AI 按痛点、人群、结果重新洗一轮。', '请把这 50 个选题改得更像短视频爆款题，要求每个题都体现痛点 + 结果，并适合零基础观众：___', '不要满足于第一版结果，第二轮优化通常会更好。')],
          unlockCondition: '完成上一节点',
          reward: { title: '初始选题库完成', description: '你已经拥有一批可以继续筛选的候选题目。' },
          checkpoint: makeCheckpoint('生成 50 个选题', '至少拿到 30 个可用候选题', '数量先到位，再做筛选')
        }),
        makeNode({
          type: 'project task',
          title: '筛出最值得先拍的 10 个题',
          objective: '把大量候选选题压缩成真正能启动的内容列表。',
          shortContent: '不是所有题都值得先做。这一节要选出最适合你当前阶段、最容易先产生成果的 10 个。',
          estimatedMinutes: 6,
          exercise: makeExercise('筛选优先级', ['从 50 个选题里选出最值得先拍的 10 个。', '为每个题标注“为什么值得先做”。'], '10 个优先选题', ['每个题都说明原因', '理由和账号方向有关']),
          aiHelp: [makeAiHelp('我不知道哪些题更容易爆', 'AI 可以从需求强度、可复制性、开头吸引力三个角度给你做排序。', '请帮我从下面这些选题里筛出 10 个最可能先出结果的，并说明排序理由：___', '先做最容易验证需求的题，再慢慢扩展难题。')],
          unlockCondition: '完成上一节点',
          reward: { title: '优先选题完成', description: '你现在已经有了真正能开拍的题单。' },
          checkpoint: makeCheckpoint('筛出前 10 个题', '每个选题都写明优先原因', '优先做你最能马上产出的题')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 2 通关确认',
          objective: '确认你已经能搭建选题库，而不是每次临时想题。',
          shortContent: '通过这一步，后面脚本章节就会直接以你选出的题为输入继续推进。',
          estimatedMinutes: 4,
          exercise: makeExercise('提交你的选题库', ['整理至少 20 个可用选题。', '圈出最想先写脚本的 3 个。'], '可执行选题库', ['至少 20 个题', '有 3 个优先题']),
          quiz: makeQuiz('为什么选题要可连续，而不是只追一个热点？', ['因为热点不好看', '因为可连续的主题才适合长期做账号', '因为平台不让追热点'], '因为可连续的主题才适合长期做账号', '一个能持续产出的选题方向，才能支撑账号长期增长。'),
          aiHelp: [makeAiHelp('我还是觉得题不够强', 'AI 可以基于你的账号定位，再补一轮“更贴近用户痛点”的选题。', '请根据我的账号定位，继续给我 20 个更贴近用户真实需求的短视频题目：___', '选题库不是一次性完成的，后面会不断迭代。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'Chapter 2 已通关', description: '下一章开始写真正可拍的短视频脚本。' },
          checkpoint: makeCheckpoint('通过 Chapter 2', '选题库完成且小测通过', '你已经拥有脚本阶段的稳定输入')
        })
      ]
    },
    {
      id: 'chapter-3-script',
      title: 'Chapter 3：AI 生成短视频脚本',
      description: '让 AI 帮你把选题变成完整脚本，学会写 Hook、内容主体和结尾行动。',
      estimatedTime: '26 分钟',
      chapterOutcome: '完成 3 个短视频完整脚本。',
      readings: [
        makeReading('短视频脚本结构', 'guide', '拆解 Hook、内容、结尾 CTA。'),
        makeReading('Storytelling Basics', 'article', '用故事和信息结构提高观看完整度。')
      ],
      mapNodes: [
        makeNode({
          type: 'intro',
          title: '理解脚本为什么决定视频成片效率',
          objective: '知道脚本不是可有可无，它决定后面的配音、字幕、分镜和粗剪是否顺。',
          shortContent: '很多人剪不出来，不是不会点软件，而是前面脚本没想清楚。脚本清晰，后面每一步都会轻松很多。',
          estimatedMinutes: 4,
          exercise: makeExercise('写下你最想先写的选题', ['从上一章的 3 个优先题里，选出最想先写脚本的一个。'], '首个脚本选题', ['明确写出一个要写脚本的题']),
          aiHelp: [makeAiHelp('我不知道脚本和选题是什么关系', 'AI 可以把一个选题拆成“脚本的每一段该讲什么”。', '请把这个短视频选题拆成脚本框架，告诉我开头、中间、结尾分别应该讲什么：___', '把选题转成结构，是写脚本的第一步。')],
          unlockCondition: '完成 Chapter 2',
          reward: { title: '脚本写作开始', description: '你已经为脚本阶段选定了第一个主题。' },
          checkpoint: makeCheckpoint('确认脚本输入', '选出一个具体题目', '不要同时写多个题，先完成一个')
        }),
        makeNode({
          type: 'concept',
          title: '掌握 Hook - Content - CTA 结构',
          objective: '理解短视频脚本的基础模板。',
          shortContent: 'Hook 用来抓注意力，Content 交付核心信息，CTA 告诉观众下一步该做什么。',
          estimatedMinutes: 5,
          exercise: makeExercise('拆 3 个脚本结构', ['把你平时刷到的 3 条短视频，分别拆成 Hook、Content、CTA。'], '脚本结构拆解', ['每条都包含 Hook、Content、CTA']),
          quiz: makeQuiz('为什么视频前 3 秒很重要？', ['因为这时候字幕最大', '因为决定用户会不会继续看', '因为平台只看前 3 秒'], '因为决定用户会不会继续看', '前 3 秒的开头抓不住注意力，后面的好内容往往没人看到。'),
          aiHelp: [makeAiHelp('我写不出吸引人的开头', 'AI 可以先给你 10 个不同风格的 Hook，再让你挑最适合的。', '请围绕这个选题给我 10 个短视频 Hook，要求口语化、开头就能抓住注意力：___', '先多生成几个版本，再挑最顺口的。')],
          unlockCondition: '完成上一节点',
          reward: { title: '脚本模板掌握', description: '你已经知道一个完整脚本至少要包含哪些部分。' },
          checkpoint: makeCheckpoint('理解脚本结构', '能说出 Hook、Content、CTA 的作用', '结构比文采更重要')
        }),
        makeNode({
          type: 'guided practice',
          title: '让 AI 生成第一个完整脚本',
          objective: '学会用清晰提示词让 AI 写出 30 秒脚本。',
          shortContent: '这一节不是追求完美，而是先写出可用的第一版。',
          estimatedMinutes: 7,
          exercise: makeExercise('生成 1 个脚本初稿', ['输入选题。', '要求 AI 按 Hook、内容、结尾结构输出 30 秒脚本。', '保存第一版脚本。'], '1 个完整脚本初稿', ['脚本包含 Hook、主体、结尾', '长度适合 30 秒']),
          aiHelp: [makeAiHelp('AI 写出来的脚本太像文章', '你可以要求它改成更像口播、更短句、更有节奏感的版本。', '请把这个脚本改成更像短视频口播的版本，要求短句、口语化、适合 30 秒以内：___', '短视频脚本不是文章，越能直接说出来越好。')],
          unlockCondition: '完成上一节点',
          reward: { title: '脚本初稿完成', description: '你已经拿到了可以继续优化的第一版脚本。' },
          checkpoint: makeCheckpoint('生成脚本初稿', '脚本必须有完整结构', '先有初稿，再做优化')
        }),
        makeNode({
          type: 'project task',
          title: '优化成 3 个可拍脚本',
          objective: '把脚本写作从“一次写一个”升级成稳定产出。',
          shortContent: '商业技能不是偶尔做出来，而是能稳定连续产出。这一节要完成 3 个脚本。',
          estimatedMinutes: 6,
          exercise: makeExercise('完成 3 个脚本', ['从选题库里选 3 个题。', '让 AI 分别生成 3 个脚本。', '优化每个脚本的 Hook 和结尾。'], '3 个完整脚本', ['每个脚本都能直接拿去配音和剪辑']),
          aiHelp: [makeAiHelp('我的脚本太平，没有吸引力', 'AI 可以帮你改得更有冲突、更有结果感，适合短视频开头。', '请帮我把这个脚本改得更吸引人，尤其强化开头 3 秒和结尾行动：___', '先强化开头和结尾，中间内容再慢慢优化。')],
          unlockCondition: '完成上一节点',
          reward: { title: '脚本批量产出完成', description: '你已经有了后面配音和分镜要用的 3 个脚本。' },
          checkpoint: makeCheckpoint('提交 3 个脚本', '至少完成 3 个结构完整脚本', '后面所有制作步骤都以这 3 个脚本为基础')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 3 通关确认',
          objective: '确认你已经能把选题变成可执行脚本。',
          shortContent: '通过这一关后，下一章会直接进入口播与字幕的生产。',
          estimatedMinutes: 4,
          exercise: makeExercise('提交脚本成果', ['选择你最满意的 1 个脚本。', '说明它的 Hook、核心信息、CTA 分别是什么。'], '脚本说明卡', ['能解释脚本结构']),
          quiz: makeQuiz('下面哪一项最符合短视频脚本的正确写法？', ['长段落、像文章一样展开', '先写 Hook，再讲核心信息，最后给行动', '想到什么写什么'], '先写 Hook，再讲核心信息，最后给行动', '零基础用户最稳的方式就是按固定结构写，容易拍、也容易优化。'),
          aiHelp: [makeAiHelp('我不确定脚本是否真的够好', 'AI 可以从“吸引力、清晰度、口播感、行动感”四个维度给你打分。', '请从吸引力、清晰度、口播感和行动感四个维度评估这个脚本，并指出最该优化的一点：___', '每次只改一个最影响结果的点。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'Chapter 3 已通关', description: '下一章开始生成声音和字幕。' },
          checkpoint: makeCheckpoint('通过 Chapter 3', '脚本成果完成且小测通过', '你已经拥有后续制作的核心文本输入')
        })
      ]
    },
    {
      id: 'chapter-4-voice-subtitles',
      title: 'Chapter 4：AI 生成口播和字幕',
      description: '把脚本变成能真正进入成片流程的声音与字幕。',
      estimatedTime: '22 分钟',
      chapterOutcome: '完成 1 条音频 + 字幕样稿。',
      readings: [
        makeReading('TTS 基础', 'guide', '理解 AI 配音的自然度、语速和情绪控制。'),
        makeReading('自动字幕的常见问题', 'article', '知道字幕如何更清晰、更适合短视频观看。')
      ],
      mapNodes: [
        makeNode({
          type: 'intro',
          title: '理解 TTS 和自动字幕能解决什么问题',
          objective: '知道为什么这一步能大幅降低零基础做视频的门槛。',
          shortContent: '有了 AI 配音和自动字幕，哪怕你不擅长口播，也能先做出完整成片流程。',
          estimatedMinutes: 3,
          exercise: makeExercise('确认你要处理的脚本', ['从 3 个脚本里选出 1 个要先做配音和字幕。'], '待处理脚本', ['明确本章使用的脚本']),
          aiHelp: [makeAiHelp('我不知道该用哪种声音', 'AI 可以根据你的内容类型推荐更合适的音色和语气。', '我的内容方向是：___。请帮我推荐更适合的 AI 配音风格、语速和语气。', '先选一个最自然、最不出戏的声音。')],
          unlockCondition: '完成 Chapter 3',
          reward: { title: '配音阶段开始', description: '你已经选择了本章要处理的脚本。' },
          checkpoint: makeCheckpoint('确认配音脚本', '明确本章要配音的 1 个脚本', '一次只做一条，更容易跑通流程')
        }),
        makeNode({
          type: 'guided practice',
          title: '生成自然口播',
          objective: '用 AI 把脚本变成自然可用的口播音频。',
          shortContent: '不是每个脚本都适合直接配音，先做一轮“口播化”处理会更自然。',
          estimatedMinutes: 6,
          exercise: makeExercise('生成配音稿和音频', ['把脚本改成更适合说出来的版本。', '用 AI TTS 工具生成音频。', '记录你选用的声音和语速。'], '一份口播稿 + 一条音频', ['配音语气自然', '句子长度适合口播']),
          aiHelp: [makeAiHelp('口播听起来太机械', 'AI 可以先把脚本改得更口语化，再让你重新生成音频。', '请把这个脚本改成更适合自然口播的版本，要求短句、停顿自然、少书面语：___', '先改脚本，再调音色，不要只怪声音。')],
          unlockCondition: '完成上一节点',
          reward: { title: '口播样稿完成', description: '你已经拿到了可继续做字幕的声音素材。' },
          checkpoint: makeCheckpoint('完成配音', '生成 1 条可用音频', '能让别人一听就懂内容')
        }),
        makeNode({
          type: 'guided practice',
          title: '生成清晰字幕',
          objective: '让字幕不只是“有”，而是适合短视频观看。',
          shortContent: '自动字幕只是开始，真正可用的字幕通常还需要做长度、断句、重点词优化。',
          estimatedMinutes: 5,
          exercise: makeExercise('完成字幕样稿', ['导入音频到剪映或 CapCut。', '生成自动字幕。', '调整断句和重点词。'], '一份可读字幕样稿', ['句子长度适中', '断句自然', '重点词醒目']),
          quiz: makeQuiz('为什么自动字幕生成后还要再检查？', ['因为工具一定会错', '因为字幕需要适合观看节奏和重点表达', '因为平台要求必须改'], '因为字幕需要适合观看节奏和重点表达', '自动字幕解决的是效率，成片效果仍然取决于你是否做了适当优化。'),
          aiHelp: [makeAiHelp('我的字幕又长又难看', 'AI 可以帮你把字幕改成更适合短视频阅读的短句版本。', '请把这段口播稿改成更适合短视频字幕显示的版本，要求短句、口语化、重点词前置：___', '字幕不是逐字照搬口播，而是服务观看体验。')],
          unlockCondition: '完成上一节点',
          reward: { title: '字幕样稿完成', description: '你已经有了本章最核心的成片素材。' },
          checkpoint: makeCheckpoint('完成字幕优化', '字幕样稿可直接用于粗剪', '重点是看着顺、不费力')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 4 通关确认',
          objective: '确认你已经能把脚本变成声音与字幕。',
          shortContent: '下一章会把这些素材推进到镜头和粗剪流程。',
          estimatedMinutes: 4,
          exercise: makeExercise('提交音频与字幕成果', ['提交 1 条音频。', '附上对应字幕样稿。', '说明你做了哪些优化。'], '音频 + 字幕成果', ['成果可以直接进入粗剪阶段']),
          quiz: makeQuiz('TTS 的核心作用是什么？', ['帮你自动剪镜头', '帮你把脚本快速变成可用语音', '帮你自动发视频'], '帮你把脚本快速变成可用语音', 'TTS 不是替代全部创作，而是把文字快速推进成声音素材。'),
          aiHelp: [makeAiHelp('我担心自己的配音不自然', 'AI 可以针对你的内容风格，给出更贴合的人设和语气建议。', '请根据我的账号方向和脚本，建议更适合的配音语气、语速和停顿方式：___', '声音要先匹配内容风格，再追求“高级感”。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'Chapter 4 已通关', description: '下一章开始进入镜头拆解与粗剪。' },
          checkpoint: makeCheckpoint('通过 Chapter 4', '完成音频与字幕成果且小测通过', '你已经拥有粗剪所需的核心素材')
        })
      ]
    },
    {
      id: 'chapter-5-rough-cut',
      title: 'Chapter 5：AI 做镜头拆解和粗剪流程',
      description: '把脚本、音频和字幕推进成镜头规划与粗剪结构。',
      estimatedTime: '26 分钟',
      chapterOutcome: '完成 1 份镜头表和 1 条粗剪版本。',
      readings: [
        makeReading('镜头语言基础', 'guide', '认识主镜头、B-roll 和节奏切换。'),
        makeReading('粗剪常见问题', 'article', '理解为什么节奏慢、信息乱会拖垮视频。')
      ],
      mapNodes: [
        makeNode({
          type: 'concept',
          title: '理解镜头拆解为什么能让剪辑更快',
          objective: '明白粗剪并不是边想边剪，而是先有镜头规划。',
          shortContent: '镜头表会告诉你每一句讲什么、配什么画面、怎么切，比直接上时间线效率高很多。',
          estimatedMinutes: 4,
          exercise: makeExercise('认识镜头表结构', ['写下镜头编号、画面说明、字幕重点这 3 个字段。', '理解它们分别在粗剪时负责什么。'], '镜头表结构说明', ['能说明镜头表至少包含哪些列']),
          aiHelp: [makeAiHelp('我不知道镜头表具体长什么样', 'AI 可以先给你一份适合短视频的镜头表示例。', '请根据短视频剪辑习惯，给我一份简单好用的镜头表模板，字段不要太多，但要适合零基础。', '先用简单表格，不要一开始做复杂制作表。')],
          unlockCondition: '完成 Chapter 4',
          reward: { title: '镜头规划认知建立', description: '你已经知道粗剪前应该先准备什么。' },
          checkpoint: makeCheckpoint('理解镜头表', '写出镜头表核心字段', '先有结构，再进入软件')
        }),
        makeNode({
          type: 'guided practice',
          title: '让 AI 生成镜头拆解表',
          objective: '把脚本逐句转成镜头与画面动作。',
          shortContent: '这一节要把脚本中的每一句，变成“该拍什么 / 该找什么素材 / 该怎么切”。',
          estimatedMinutes: 7,
          exercise: makeExercise('生成镜头表', ['把脚本输入给 AI。', '让 AI 按句生成镜头拆解。', '保留镜头编号、画面动作、字幕重点。'], '1 份镜头拆解表', ['至少包含 5 个镜头', '每句对应一段画面']),
          aiHelp: [makeAiHelp('我不知道每句该配什么画面', 'AI 可以根据内容类型给出更适合的主镜头和辅助画面建议。', '根据下面这段脚本，请为每一句配一个适合的画面，并说明是主镜头还是 B-roll：___', '如果想不到复杂镜头，先用“人说话 + 辅助画面”最稳。')],
          unlockCondition: '完成上一节点',
          reward: { title: '镜头表完成', description: '你已经有了进入粗剪的清晰路线图。' },
          checkpoint: makeCheckpoint('完成镜头表', '镜头表至少 5 行且画面匹配脚本', '镜头要服务信息，不要为了花哨而花哨')
        }),
        makeNode({
          type: 'project task',
          title: '完成第一版粗剪',
          objective: '把镜头、音频、字幕放到一起，形成能看的第一版视频。',
          shortContent: '粗剪阶段不要先抠细节，先把节奏和结构跑通。',
          estimatedMinutes: 8,
          exercise: makeExercise('做出粗剪版', ['导入音频、字幕和镜头素材。', '按镜头表完成时间线排列。', '先把结构和节奏走通。'], '1 条粗剪版视频', ['能完整看完', '信息顺序正确', '没有明显拖沓']),
          aiHelp: [makeAiHelp('视频节奏太慢', 'AI 可以根据脚本和镜头表给你指出最该删掉或压缩的部分。', '这是我的脚本和镜头表，请帮我找出节奏最慢的 3 个地方，并告诉我该怎么剪短：___', '先删重复信息，再处理花字和转场。')],
          unlockCondition: '完成上一节点',
          reward: { title: '粗剪版完成', description: '你已经有了能继续包装的第一版视频。' },
          checkpoint: makeCheckpoint('做出粗剪版', '视频能完整播放并保留核心信息', '粗剪重点是结构正确，不是精修')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 5 通关确认',
          objective: '确认你已经能把文本素材推进成一条粗剪视频。',
          shortContent: '下一章会开始做点击率相关的包装动作。',
          estimatedMinutes: 4,
          exercise: makeExercise('提交粗剪成果', ['提交镜头表。', '提交粗剪版本。', '写下你准备下一章重点优化的地方。'], '镜头表 + 粗剪成果', ['成果可直接进入包装阶段']),
          quiz: makeQuiz('粗剪阶段最应该优先关注什么？', ['特效够不够炫', '结构和节奏是否顺', '字体够不够花'], '结构和节奏是否顺', '粗剪阶段先把结构走通，后面再做包装和细节优化。'),
          aiHelp: [makeAiHelp('我总想一边粗剪一边精修', 'AI 可以帮你把粗剪和精修的工作边界分清楚。', '请帮我区分短视频剪辑里“粗剪阶段”和“精修阶段”分别该做什么，避免我一开始就陷入细节。', '先完成第一版，再谈高级感。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'Chapter 5 已通关', description: '下一章开始做标题、封面和发布包装。' },
          checkpoint: makeCheckpoint('通过 Chapter 5', '粗剪成果完成且小测通过', '你已经从“文本”进入“视频成品”阶段')
        })
      ]
    },
    {
      id: 'chapter-6-packaging',
      title: 'Chapter 6：AI 做标题、封面、发布文案',
      description: '提升点击率和发布完成度，让视频更像一个可真实上线的作品。',
      estimatedTime: '24 分钟',
      chapterOutcome: '完成 10 个标题、1 套封面方向和 1 条发布文案。',
      readings: [
        makeReading('短视频标题心理学', 'article', '理解数字、问题、对比、结果如何提升点击。'),
        makeReading('封面信息层级', 'guide', '让封面在手机屏幕上也能迅速看懂。')
      ],
      mapNodes: [
        makeNode({
          type: 'concept',
          title: '理解包装为什么影响播放',
          objective: '知道好内容如果没有好包装，也可能失去点击机会。',
          shortContent: '标题、封面、发布文案不是附属品，它们决定用户会不会先点进来。',
          estimatedMinutes: 4,
          exercise: makeExercise('观察 3 个高点击包装', ['找 3 条和你赛道相近的视频。', '分别记录它们的标题、封面和第一眼吸引点。'], '包装观察记录', ['能说出每条内容的吸引点']),
          aiHelp: [makeAiHelp('我总觉得包装是玄学', 'AI 可以帮你把“为什么这个标题更容易点开”讲清楚。', '请分析下面 3 个短视频标题分别利用了什么点击心理：___', '看懂规律后，你就不会只凭感觉起标题。')],
          unlockCondition: '完成 Chapter 5',
          reward: { title: '包装认知建立', description: '你开始理解点击率来自内容前的第一层吸引。' },
          checkpoint: makeCheckpoint('理解包装作用', '完成 3 个包装案例观察', '包装决定用户会不会给你第一眼机会')
        }),
        makeNode({
          type: 'guided practice',
          title: '让 AI 生成 10 个标题',
          objective: '学会批量生成并筛选更适合短视频的标题。',
          shortContent: '标题不用一次想一个，先批量生成，再筛出最适合你内容气质的。',
          estimatedMinutes: 6,
          exercise: makeExercise('生成标题池', ['把视频核心内容告诉 AI。', '要求生成 10 个爆款标题。', '从中选出最适合的 3 个。'], '10 个标题 + 3 个备选', ['标题足够具体', '适合短视频平台', '能体现痛点或结果']),
          aiHelp: [makeAiHelp('我写的标题都太普通', 'AI 可以帮你改成更有点击欲望的版本，比如数字、问题、对比、结果式写法。', '请围绕这个视频内容，给我 10 个更有点击欲望的短视频标题，尽量使用数字、问题、对比或结果式表达：___', '别先纠结唯一最佳，先拿到一批可比较的标题。')],
          unlockCondition: '完成上一节点',
          reward: { title: '标题池完成', description: '你已经拥有一批可筛选的标题候选。' },
          checkpoint: makeCheckpoint('完成标题生成', '至少生成 10 个标题', '先多生成，再比较')
        }),
        makeNode({
          type: 'guided practice',
          title: '设计封面和发布文案',
          objective: '完成视频上线前的最后包装动作。',
          shortContent: '封面解决“第一眼看什么”，发布文案解决“发出去配什么话”。',
          estimatedMinutes: 6,
          exercise: makeExercise('完成封面与文案', ['生成 3 个封面文案方向。', '确定 1 个主封面方向。', '写 1 条发布文案。'], '封面方向 + 发布文案', ['封面文案简洁', '发布文案和视频主题一致']),
          aiHelp: [
            makeAiHelp('我不会做封面', 'AI 可以先给你封面文案、构图和关键词方向，不需要一开始就会设计。', '请根据这条视频内容，给我 3 个短视频封面方向，包括封面文案、构图建议和视觉关键词：___', '封面先追求信息清楚，再追求高级。'),
            makeAiHelp('发布文案总是很普通', 'AI 可以帮你改得更像真实创作者发布时会写的话。', '请把这段发布文案改得更像短视频创作者会发的版本，要求自然、有互动感，不要太书面：___', '发布文案重点是自然，不是堆信息。')
          ],
          unlockCondition: '完成上一节点',
          reward: { title: '包装素材完成', description: '你已经拥有可以真正上线的标题、封面和文案。' },
          checkpoint: makeCheckpoint('完成包装素材', '至少提交 1 套可用封面方向和 1 条文案', '包装要和视频内容保持一致')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 6 通关确认',
          objective: '确认你已经能把内容包装成一条可发布作品。',
          shortContent: '最后一章会把整条流程复盘，并推动你完成 3 条完整视频。',
          estimatedMinutes: 4,
          exercise: makeExercise('提交发布包', ['提交 3 个标题。', '提交 1 套封面方向。', '提交 1 条发布文案。'], '可发布包装包', ['标题、封面、文案齐全']),
          quiz: makeQuiz('下面哪一项最能提升用户“愿不愿意点开”的概率？', ['标题和封面是否清楚又吸引', '字幕颜色是否高级', '转场是否很多'], '标题和封面是否清楚又吸引', '点击发生在内容播放之前，所以包装非常关键。'),
          aiHelp: [makeAiHelp('我总是选不出最终标题', 'AI 可以从点击欲望、清晰度、匹配度三个维度帮你做最后一轮筛选。', '请从下面这些标题里选出最适合发布的 3 个，并说明为什么：___', '选不出的时候，就看“是否清楚 + 是否有吸引力”。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'Chapter 6 已通关', description: '最后一章开始把整套工作流真正跑通。' },
          checkpoint: makeCheckpoint('通过 Chapter 6', '发布包装包完成且小测通过', '你现在距离完整上线只差最后复盘和重复执行')
        })
      ]
    },
    {
      id: 'chapter-7-workflow',
      title: 'Chapter 7：完整工作流复盘与提效方案',
      description: '把前面学到的全部动作串起来，形成稳定可复用的 AI 视频剪辑工作流。',
      estimatedTime: '30 分钟',
      chapterOutcome: '完成 3 条完整 AI 短视频，并总结自己的工作流。',
      readings: [
        makeReading('工作流设计基础', 'guide', '把重复动作整理成稳定流程，减少每次重做的成本。'),
        makeReading('复盘模板', 'prompt', '通过固定问题快速发现内容和剪辑问题。')
      ],
      mapNodes: [
        makeNode({
          type: 'review',
          title: '回看完整链路',
          objective: '看清楚你已经掌握了哪些动作，以及这些动作如何串成一条完整流程。',
          shortContent: '你已经完成了定位、选题、脚本、口播字幕、粗剪、包装。最后一章要把这些拼成真正可复制的工作流。',
          estimatedMinutes: 4,
          exercise: makeExercise('列出你的完整流程', ['按顺序写下从选题到发布的全部步骤。'], '一份完整工作流草稿', ['步骤顺序完整']),
          aiHelp: [makeAiHelp('我觉得自己学了很多，但串不起来', 'AI 可以把你已完成的章节整理成一条清晰的工作流。', '请根据我已经学过的这些内容，帮我整理成一条从选题到发布的 AI 视频制作工作流：___', '复盘不是回忆细节，而是找出稳定步骤。')],
          unlockCondition: '完成 Chapter 6',
          reward: { title: '工作流草图建立', description: '你已经能看见整条流程的大框架。' },
          checkpoint: makeCheckpoint('列出全流程', '写出完整制作顺序', '能复述出来，后面才方便优化')
        }),
        makeNode({
          type: 'project task',
          title: '完成第 1 条完整视频',
          objective: '把整套流程完整跑通一次。',
          shortContent: '第一条完整视频最重要的不是完美，而是闭环跑通。',
          estimatedMinutes: 8,
          exercise: makeExercise('跑通闭环', ['从选题库里选一个题。', '按流程完成脚本、口播字幕、粗剪、包装和发布准备。'], '第 1 条完整视频', ['完整走完流程', '成果可展示']),
          aiHelp: [makeAiHelp('我一做完整闭环就慌', 'AI 可以把完整工作流拆成今天就能完成的小清单。', '请把完整 AI 视频制作流程拆成今天一天内可以完成的任务清单，适合零基础用户照着做。', '把完整闭环拆成小清单，会轻松很多。')],
          unlockCondition: '完成上一节点',
          reward: { title: '第 1 条视频完成', description: '你已经真正跑通了一次完整闭环。' },
          checkpoint: makeCheckpoint('完成第一条完整视频', '成果可展示、流程完整', '第一条重点是跑通，不是追求极致')
        }),
        makeNode({
          type: 'project task',
          title: '完成第 2 和第 3 条视频',
          objective: '把能力从“一次做出来”变成“连续做出来”。',
          shortContent: '真正的商业能力，不是偶尔做出一条，而是能稳定做出多条。',
          estimatedMinutes: 8,
          exercise: makeExercise('完成 3 条作品目标', ['用同样流程再完成 2 条短视频。', '记录每条内容花了多长时间。'], '3 条完整视频作品', ['至少完成 3 条成品', '每条都能说明自己的流程']),
          aiHelp: [makeAiHelp('第二条开始就没动力了', 'AI 可以帮你把“重复执行”变成更可坚持的短计划。', '请帮我把完成 3 条 AI 短视频的目标拆成一个 3 天执行计划，每天只做关键动作。', '重复能力的建立，来自稳定节奏，不来自一口气爆发。')],
          unlockCondition: '完成上一节点',
          reward: { title: '3 条作品完成', description: '你已经拥有一组真正能展示学习成果的作品。' },
          checkpoint: makeCheckpoint('完成 3 条视频', '提交 3 条完整作品', '从 1 条到 3 条，才算真的掌握了流程')
        }),
        makeNode({
          type: 'checkpoint',
          title: 'Chapter 7 最终通关',
          objective: '把这门技能收口成真正可重复执行的商业能力。',
          shortContent: '当你能稳定做出作品，并说清楚自己的流程，这门技能就不再只是“学过”，而是“会用”。',
          estimatedMinutes: 5,
          exercise: makeExercise('提交你的 AI 视频工作流', ['整理你的步骤、常用 Prompt、标题模板和复盘方法。', '写下你之后会如何继续复用这套方法。'], '个人 AI 视频工作流手册', ['包含步骤、Prompt、模板、复盘方法']),
          quiz: makeQuiz('学完整门课后，最重要的成果是什么？', ['记住所有术语', '能独立完成短视频从选题到发布的完整流程', '会打开很多工具'], '能独立完成短视频从选题到发布的完整流程', '真正的学习成果不是记住概念，而是具备可执行、可复用、可交付的能力。'),
          aiHelp: [makeAiHelp('我不知道该怎么总结自己的方法', 'AI 可以帮你把已经完成的作品反推成一套个人工作流手册。', '请根据我完成的 3 条视频作品，帮我整理成一套可重复使用的 AI 视频剪辑工作流手册，包括步骤、常用 Prompt、复盘问题。', '好的工作流手册应该让下次的自己也能照着继续做。')],
          unlockCondition: '完成上一节点',
          reward: { title: 'AI 视频剪辑技能通关', description: '你已经具备独立完成 AI 辅助短视频的商业基础能力。' },
          checkpoint: makeCheckpoint('通过整门技能', '3 条视频成果 + 工作流手册 + 最终小测通过', '恭喜你正式通关 AI 视频剪辑技能')
        })
      ]
    }
  ]
})

const teaserSkill = (config) => buildSkill({
  ...config,
  description: `${config.title} 技能路径正在持续完善中，当前已开放技能概览和基础地图结构。`,
  difficulty: 'easy',
  learningOutcome: `完成 ${config.title} 路径后，你将能做出一份可展示的 AI 成果。`,
  capabilityOutcome: config.capabilityOutcome || `掌握 ${config.title} 的基础商业表达与交付能力。`,
  projectResult: config.projectResult || config.finalProject,
  entryLabel: config.entryLabel || `进入${config.title}`,
  estimatedDuration: '3 章 / 3 个节点',
  freeStepCount: 2,
  chapters: [
    {
      id: `${config.id}-chapter-1`,
      title: 'Chapter 1：认识这条技能路径',
      description: '理解这条技能最终会带来什么商业结果。',
      estimatedTime: '10 分钟',
      chapterOutcome: '完成个人学习目标记录。',
      mapNodes: [
        makeNode({
          type: 'intro',
          title: '技能总览',
          objective: '理解这条技能最终能交付什么成果。',
          shortContent: `先看懂 ${config.title} 会带你做出什么。`,
          estimatedMinutes: 3,
          exercise: makeExercise('记录学习目标', ['写下你想通过这门技能解决什么问题。'], '学习目标记录', ['目标足够具体']),
          aiHelp: [makeAiHelp('我还不确定这门技能值不值得学', 'AI 可以先帮你把成果和适用场景讲清楚。', `请告诉我学会 ${config.title} 后，我可以做出什么可展示成果，以及适合哪些应用场景。`, '先看成果，再决定投入。')],
          unlockCondition: '默认解锁',
          reward: { title: '技能已开启', description: '你已经进入这条技能路径。' },
          checkpoint: makeCheckpoint('完成技能概览', '写下你的学习目标', '目标越清楚，推进越容易')
        }),
        makeNode({
          type: 'concept',
          title: '理解核心能力模块',
          objective: '知道这门技能通常由哪几个核心动作组成。',
          shortContent: `${config.title} 的训练会按基础理解、动手实践、成果整理三段式展开。`,
          estimatedMinutes: 3,
          exercise: makeExercise('整理能力模块', ['写出你认为这门技能最关键的 3 个动作。'], '能力模块草稿', ['至少 3 个模块']),
          aiHelp: [makeAiHelp('我不知道这门技能学哪些东西', 'AI 可以先给你一版适合零基础的能力结构图。', `请把 ${config.title} 这门技能拆成适合零基础学习的 3 到 5 个核心能力模块。`, '先掌握结构，再深入细节。')],
          unlockCondition: '完成上一节点',
          reward: { title: '能力框架建立', description: '你已经知道后面大概要学什么。' },
          checkpoint: makeCheckpoint('列出核心模块', '写出 3 个核心动作', '不需要很准，但要有框架')
        }),
        makeNode({
          type: 'checkpoint',
          title: '技能预热完成',
          objective: '确认你已经准备好进入后续完整内容。',
          shortContent: '后续会继续补齐更完整的节点和实战内容。',
          estimatedMinutes: 4,
          exercise: makeExercise('完成预热确认', ['总结你最想先完成的一个成果。'], '预热确认记录', ['成果目标具体']),
          aiHelp: [makeAiHelp('我还不确定该怎么开始', 'AI 可以给你一条最简单的入门路径。', `请给我一条学习 ${config.title} 的最短起步路径，适合零基础。`, '从最简单的一个成果开始。')],
          unlockCondition: '完成上一节点',
          reward: { title: '技能预热通关', description: '这条技能已进入待扩展状态。' },
          checkpoint: makeCheckpoint('完成预热', '总结你的起步成果', '后续可继续扩展为完整地图')
        })
      ]
    }
  ]
})

const courseDatabase = {
  'ai-editing-camp': aiEditingSkill,
  'ai-digital-human': teaserSkill({
    id: 'ai-digital-human',
    category: 'digital-human',
    title: 'AI数字人',
    subtitle: '学会制作可讲解、可展示、可发布的数字人口播内容',
    icon: '人',
    marketValue: '适合教育、销售和知识内容场景，能提升标准化表达效率。',
    capabilityOutcome: '能够用 AI 做出可讲解、可展示、可发布的数字人口播内容。',
    finalProject: '完成 1 个可展示的数字人口播作品。',
    projectResult: '1 个可展示的数字人口播成片。',
    suitableFor: ['教育从业者', '知识创作者', '品牌运营']
  }),
  'ai-ppt-studio': teaserSkill({
    id: 'ai-ppt-studio',
    category: 'presentation',
    title: 'AI PPT制作',
    subtitle: '从不会搭结构，到做出能汇报、能展示的商业级 PPT',
    icon: 'PPT',
    marketValue: '适合职场汇报、咨询提案和教育培训场景。',
    capabilityOutcome: '能够独立生成汇报级结构、页面内容和可展示的商业 PPT。',
    finalProject: '完成 1 份可展示的商业级 AI PPT。',
    projectResult: '1 份可展示的商业级 PPT 成果。',
    suitableFor: ['职场新人', '顾问', '培训讲师']
  }),
  'ai-app-builder': teaserSkill({
    id: 'ai-app-builder',
    category: 'app',
    title: 'AI App开发',
    subtitle: '用 AI 搭出能展示、能验证想法的小应用',
    icon: 'App',
    marketValue: '适合创业验证、产品原型和接单展示。',
    capabilityOutcome: '能够独立完成一个可演示、可验证想法的 AI 小应用。',
    finalProject: '完成 1 个可演示的 AI 小应用。',
    projectResult: '1 个可演示的 AI 小应用 Demo。',
    suitableFor: ['创业者', '产品经理', '独立开发者']
  }),
  'ai-game-builder': teaserSkill({
    id: 'ai-game-builder',
    category: 'game',
    title: 'AI 游戏开发',
    subtitle: '从点子到可玩 Demo，快速做出小游戏作品',
    icon: '游',
    marketValue: '适合创意表达、作品集和轻量商业验证。',
    capabilityOutcome: '能够把游戏点子转成一个可玩的 AI 小游戏作品。',
    finalProject: '完成 1 个可玩的 AI 小游戏 Demo。',
    projectResult: '1 个可玩的 AI 游戏 Demo。',
    suitableFor: ['学生', '创意开发者', '作品集用户']
  })
}

export default async function () {
  const db = cloud.database()
  const existingCourses = await db.collection('courses').get()
  let removedCount = 0

  for (const item of existingCourses.data || []) {
    if (!courseDatabase[item._id]) {
      try {
        await db.collection('courses').doc(item._id).remove()
        removedCount += 1
      } catch (error) {
        // Best-effort cleanup.
      }
    }
  }

  let count = 0
  for (const [key, data] of Object.entries(courseDatabase)) {
    await db.collection('courses').doc(key).set(data)
    count += 1
  }

  return {
    success: true,
    message: `已写入 ${count} 条技能路径，并尝试清理 ${removedCount} 条旧课程。当前主路径为 AI视频剪辑。`
  }
}
