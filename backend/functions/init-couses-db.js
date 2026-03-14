import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const db = cloud.database()

  const ebookStyle = `
  <style>
    .ebook-container { display: flex; flex-direction: column; gap: 2rem; padding-bottom: 2rem; margin-top: 1rem; }
    .ebook-page { background: linear-gradient(145deg, #18181b, #09090b); border: 1px solid #27272a; border-radius: 1.5rem; padding: 2.5rem; box-shadow: 0 20px 40px rgba(0,0,0,0.6); position: relative; overflow: hidden; transition: transform 0.4s ease, border-color 0.4s; }
    .ebook-page:hover { transform: translateY(-4px); border-color: #3b82f6; box-shadow: 0 25px 50px rgba(59,130,246,0.15); }
    .ebook-page::before { content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 60%); opacity: 0; transition: opacity 0.5s; pointer-events: none; }
    .ebook-page:hover::before { opacity: 1; }
    .page-num { position: absolute; bottom: 0.5rem; right: 1rem; font-size: 6rem; font-family: 'Fira Code', monospace; font-weight: 900; color: rgba(255,255,255,0.02); z-index: 0; pointer-events: none; user-select: none; }
    .ebook-content { position: relative; z-index: 10; }
    .ebook-image-box { width: 100%; height: 220px; background: #000; border-radius: 1rem; margin-bottom: 1.5rem; border: 1px solid #3f3f46; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative; }
    .ebook-image-box span { color: #71717a; font-size: 0.9rem; font-weight: bold; letter-spacing: 2px; z-index: 2; text-shadow: 0 2px 4px rgba(0,0,0,0.8); background: rgba(0,0,0,0.6); padding: 4px 12px; border-radius: 6px; backdrop-filter: blur(4px); }
    .ebook-image-box::after { content: ''; position: absolute; inset: 0; background: linear-gradient(45deg, transparent, rgba(255,255,255,0.05), transparent); animation: sweep 3s infinite; }
    @keyframes sweep { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
    .scroll-hint { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem; font-size: 0.85rem; color: #a1a1aa; animation: bounce 2s infinite; margin-bottom: 1rem; font-weight: bold; }
    @keyframes bounce { 0%, 100% { transform: translateY(0); opacity: 0.6; } 50% { transform: translateY(6px); opacity: 1; } }
    .highlight-text { color: #60a5fa; font-weight: bold; }
    /* 新增：保姆级操作提示框与警告框样式 */
    .action-box { background: rgba(59,130,246,0.1); border-left: 4px solid #3b82f6; padding: 1.25rem; border-radius: 0 0.5rem 0.5rem 0; margin: 1.5rem 0; }
    .warning-box { background: rgba(245,158,11,0.1); border-left: 4px solid #f59e0b; padding: 1.25rem; border-radius: 0 0.5rem 0.5rem 0; margin: 1.5rem 0; }
    .guide-list { list-style-type: decimal; padding-left: 1.5rem; color: #d4d4d8; margin-top: 0.5rem; font-size: 0.9rem; line-height: 1.6; }
    .guide-list li { margin-bottom: 0.5rem; }
    .guide-list code { background: rgba(255,255,255,0.1); padding: 0.1rem 0.3rem; border-radius: 4px; color: #93c5fd; }
  </style>
  `

  const includeRule = (value, scope = 'global', message = '') => ({
    type: 'mustInclude',
    value,
    scope,
    message: message || `缺少关键结构：${value}`
  })

  const forbidRule = (value, scope = 'global', message = '') => ({
    type: 'mustNotInclude',
    value,
    scope,
    message: message || `当前关卡不该提前出现：${value}`
  })

  const makeValidation = ({
    passMessage,
    failTitle,
    rescueAfter = 2,
    commentStrip = true,
    mustIncludeRules = [],
    forbiddenRules = []
  }) => ({
    version: 2,
    commentStrip,
    passMessage,
    failTitle,
    rescueAfter,
    mustIncludeRules,
    forbiddenRules
  })

  const courseDatabase = {
    pomodoro: {
      title: '全栈实践：番茄时钟',
      icon: '⏱️',
      isPro: false,
      finalGoal: '学完后，学生应能完成一个可直接运行并可部署的番茄时钟页面：具备极光毛玻璃 UI、自定义分钟数、稳定倒计时、SVG 进度环、开始/暂停/重置、基于用户手势解锁的可靠提示音，以及完整交互闭环。',
      engineHints: {
        validationMode: 'scoped-rules',
        stripCommentsBeforeValidate: true,
        preferRepairOverRewrite: true,
        rescueAfter: 2
      },
      steps: [
        {
          title: 'Chapter 1：打造极光专注舱 (UI构建)',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 先把界面骨架搭稳，再做功能</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <div class="ebook-image-box"><img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="UI" class="absolute inset-0 w-full h-full object-cover opacity-40"></div>
                <h4 class="text-xl font-black text-white mb-3">🧱 这一关只做外壳</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">你现在需要的不是功能，而是一张可扩展的主卡片。后面的输入框、圆环、按钮和倒计时都会挂在这张卡片上。</p>
                <p class="text-zinc-400 text-sm leading-relaxed">所以这一步故意不让你写 JavaScript，也不让你先塞时间和按钮。</p>
              </div>
            </div>
            <div class="ebook-page border-blue-500/50">
              <span class="page-num text-blue-500/10">02</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-blue-400 mb-3">🎯 本关结果</h4>
                <p class="text-zinc-300 text-sm leading-relaxed">得到一个全屏深色渐变背景，中间是一张毛玻璃主卡片，卡片内部只有标题区和空白占位区。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：Basic concepts of grid layout',
              url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts',
              note: '帮助你稳定搭建卡片内部区域。'
            },
            {
              title: 'MDN 官方：CSS grid layout',
              url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout',
              note: '提前建立布局意识，后面扩展更稳。'
            }
          ],
          guidedBuild: [
            '创建全屏根容器。',
            '加入深色渐变背景。',
            '中间放一张带圆角和毛玻璃效果的主卡片。',
            '卡片内部先只放标题和空白占位区。'
          ],
          checkpoint: [
            '页面是否已经全屏居中？',
            '主卡片是否有毛玻璃效果？',
            '这一关是否没有写任何 JS？'
          ],
          deliverable: '完成一个稳定的番茄时钟 UI 外壳。',
          quiz: {
            question: '实现毛玻璃效果，除了背景半透明，还必须用到哪个关键的 CSS 魔法滤镜？',
            options: ['box-shadow (阴影)', 'backdrop-filter: blur() (背景模糊)', 'opacity (整体透明度)'],
            answer: 'backdrop-filter: blur() (背景模糊)',
            explanation: '单纯透明只会让卡片发灰，真正的毛玻璃需要 blur。'
          },
          promptTemplate: [
            '请在不添加任何 JavaScript 的前提下，只完成番茄时钟第1关骨架：生成一个全屏深色渐变背景，中间放一张宽约350px的毛玻璃主卡片。卡片内部只保留标题区和一个空白内容占位区，不要加入时间数字、输入框、按钮、任务列表、统计面板、页脚文案。',
            '请输出完整 HTML + Tailwind CSS。目标是一个干净、可扩展的 UI 外壳，而不是成品页。'
          ],
          fallbackPrompt: [
            '你刚才把后面关卡的内容提前做出来了。请回到第1关，只保留：全屏渐变背景 + 中央毛玻璃主卡片 + 标题 + 空占位区。删除按钮、倒计时数字、输入框、SVG、JS。'
          ],
          repairPrompt: [
            '不要重写整页，只修复当前代码，让它回到第1关要求：保留深色渐变背景、毛玻璃主卡片、标题和空占位区；删除 JS、按钮、输入框、SVG 和时间数字。'
          ],
          rescueScaffold: `<!DOCTYPE html>
<html lang="zh">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pomodoro Step1</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-gradient-to-br from-zinc-950 via-slate-900 to-blue-950 flex items-center justify-center text-white">
  <main class="w-full max-w-[350px] rounded-3xl bg-black/30 backdrop-blur-xl border border-white/10 p-8 shadow-2xl">
    <h1 class="text-3xl font-bold mb-4">极光专注舱</h1>
    <div class="h-40 rounded-2xl border border-dashed border-white/15"></div>
  </main>
</body>
</html>`,
          validation: makeValidation({
            passMessage: '外壳已经搭稳了，可以开始放输入框和圆环了。',
            failTitle: '这一步先只做 UI 外壳，不要把后面的功能提前塞进来。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('bg-gradient', 'global', '需要全屏渐变背景氛围'),
              includeRule('backdrop-blur', 'global', '需要毛玻璃主卡片'),
              includeRule('max-w-[350px]', 'global', '主卡片宽度还没有收住')
            ],
            forbiddenRules: [
              forbidRule('<svg', 'global', '这一关还没到圆环界面'),
              forbidRule('setInterval', 'scriptOnly', '这一关不能提前写倒计时逻辑'),
              forbidRule('AudioContext', 'scriptOnly', '这一关还没到提示音'),
              forbidRule('25:00', 'visibleDom', '这一关还不需要时间文本'),
              forbidRule('START', 'visibleDom', '这一关还不需要控制按钮')
            ]
          }),
          ai_constraint: '这是纯 UI 骨架关。绝对不能写任何 JavaScript，不能出现倒计时数字、控制按钮、输入框或 SVG 圆环。'
        },
        {
          title: 'Chapter 2：视觉大升级：SVG 霓虹发光环',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这一章只把静态界面做完整</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3">🎨 用 SVG 把时间变成可视化对象</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">这一关要把输入区、SVG 双层圆环、中心时间文本和 START 按钮摆出来，但仍然不要写任何倒计时逻辑。</p>
                <p class="text-zinc-400 text-sm leading-relaxed">也就是说，这一步的成品看起来像计时器，但它还是静态的。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：SVG Element Reference',
              url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Element',
              note: '理解 SVG 常见元素。'
            },
            {
              title: 'MDN 官方：<circle>',
              url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Element/circle',
              note: '直接学习 circle 的 cx、cy、r。'
            }
          ],
          guidedBuild: [
            '顶部加入分钟输入框。',
            '中间加入一个双层 SVG 圆环。',
            '中心显示默认时间 25:00。',
            '底部只放一个 START 按钮。'
          ],
          checkpoint: [
            '是否已经有输入框？',
            '是否有双层圆环和中心时间文本？',
            '是否依然没有任何 JS 逻辑？'
          ],
          deliverable: '完成静态版番茄时钟界面。',
          quiz: {
            question: '在前端开发中，如果想绘制出边缘极为清晰、放大绝对不失真，还能通过代码精准控制的进度环图形，最佳技术选型是？',
            options: ['普通图片 (jpg/png)', 'SVG (可缩放矢量图形)', 'CSS border'],
            answer: 'SVG (可缩放矢量图形)',
            explanation: '进度环需要可计算、可缩放、可动态控制，SVG 最适合。'
          },
          promptTemplate: [
            '请在第1关骨架基础上，只完成番茄时钟第2关静态界面：卡片顶部加入分钟输入框，中间加入一个 SVG 双层圆环，圆环中心显示默认时间 25:00，底部只放一个 START 按钮。',
            '请不要写任何 JavaScript，不要加入 RESET，不要做任务列表、统计面板或铃声。我要的是完整但静态的时间视觉布局。'
          ],
          fallbackPrompt: [
            '请修正为第2关静态版：保留输入框 + SVG 双层圆环 + 中心时间文本 + 一个 START 按钮。移除所有 JS、RESET、音频和多余模块。'
          ],
          repairPrompt: [
            '不要重写整页，只在现有结构上补出静态版输入框、双层 SVG 圆环、中心 25:00 和一个 START 按钮。删除 JS、RESET 和提示音。'
          ],
          rescueScaffold: `<!DOCTYPE html>
<html lang="zh">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pomodoro Step2</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-gradient-to-br from-zinc-950 via-slate-900 to-blue-950 flex items-center justify-center text-white">
  <main class="w-full max-w-[380px] rounded-3xl bg-black/30 backdrop-blur-xl border border-white/10 p-8 shadow-2xl text-center">
    <input type="number" value="25" class="w-full mb-6 px-4 py-3 rounded-xl bg-zinc-900/70 border border-zinc-700 text-center outline-none" />
    <div class="relative w-[250px] h-[250px] mx-auto mb-6">
      <svg class="w-full h-full -rotate-90" viewBox="0 0 250 250">
        <circle cx="125" cy="125" r="110" fill="none" stroke="#334155" stroke-width="10"></circle>
        <circle cx="125" cy="125" r="110" fill="none" stroke="#3b82f6" stroke-width="10" stroke-linecap="round"></circle>
      </svg>
      <div class="absolute inset-0 flex items-center justify-center text-4xl font-bold">25:00</div>
    </div>
    <button class="w-full py-3 rounded-xl bg-white text-black font-bold">START</button>
  </main>
</body>
</html>`,
          validation: makeValidation({
            passMessage: '静态界面已经完整，下一步可以开始接倒计时逻辑。',
            failTitle: '这一关要的是完整静态界面，不要提前进入功能闭环。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('<svg', 'global', '还没有 SVG 圆环容器'),
              includeRule('<circle', 'global', '圆环至少要有 circle 图形'),
              includeRule('25:00', 'visibleDom', '圆环中心需要默认时间文本'),
              includeRule('input', 'global', '顶部输入框还没出现')
            ],
            forbiddenRules: [
              forbidRule('setInterval', 'scriptOnly', '这一关还不能开始写倒计时'),
              forbidRule('clearInterval', 'scriptOnly', '这一关还没到暂停重置'),
              forbidRule('AudioContext', 'scriptOnly', '这一关还没到提示音'),
              forbidRule('RESET', 'visibleDom', '这一关暂时只需要 START 按钮')
            ]
          }),
          ai_constraint: '这一关只能做视觉布局。允许输入框、圆环、中心时间、一个开始按钮；禁止任何 JS 定时器和控制逻辑。'
        },
        {
          title: 'Chapter 3：自由掌控：定时器与自由时间设置',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这一章让时间真正开始流动</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3">⏱️ 这一步只做“读值 + 倒计时”</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">点击 START 时读取输入框分钟数，把它换成秒数，再用 setInterval 每秒更新一次中心时间文本。</p>
                <p class="text-zinc-400 text-sm leading-relaxed">现在先别碰圆环联动、RESET 和铃声，只把倒计时文本做扎实。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：Window.setInterval()',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval',
              note: '理解定时器如何重复执行。'
            },
            {
              title: 'MDN 官方：Window.clearInterval()',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/clearInterval',
              note: '提前建立“定时器必须可清理”的意识。'
            }
          ],
          guidedBuild: [
            '获取输入框、时间文本、开始按钮的 DOM。',
            '点击 START 时读取 input.value。',
            '把分钟数乘以 60 变成总秒数。',
            '开启 setInterval，每秒更新一次 mm:ss。'
          ],
          checkpoint: [
            '点击 START 后时间是否开始倒数？',
            '输入不同分钟数时逻辑是否都正常？',
            '是否用 padStart 保证两位数显示？'
          ],
          deliverable: '完成“自定义分钟数 + 倒计时显示”逻辑。',
          quiz: {
            question: '要让用户可以自由设置专注时间，我们需要在用户点击开始时，使用 JavaScript 去哪里获取他们填写的时间数值？',
            options: ['从 CSS 文件里读取', '从 <input> 输入框的 value 属性中读取', '通过 setInterval 获取'],
            answer: '从 <input> 输入框的 value 属性中读取',
            explanation: '定时器只负责重复执行逻辑，真正的时间来源应该是输入框里的值。'
          },
          promptTemplate: [
            '请在现有番茄时钟界面基础上，只补第3关逻辑：点击 START 后读取输入框的分钟数，把它乘以 60 变成总秒数，使用 setInterval 每秒更新中心时间文本。显示格式必须是 mm:ss，并使用 padStart 补齐两位数。',
            '请不要实现圆环联动、RESET、音效、isRunning 锁。只把自定义时间 + 倒计时文本更新做扎实。'
          ],
          fallbackPrompt: [
            '请只修复第3关核心：读取 input.value、换算成秒、setInterval 每秒更新一次 timeDisplay、格式是 padStart 的 mm:ss。不要加入圆环动画、RESET、Audio 或 isRunning。'
          ],
          repairPrompt: [
            '保持现有 HTML 结构不变，只补上：读取 input.value、换算成秒、setInterval 倒计时、padStart 格式化中心时间文本。不要写圆环联动、RESET、提示音或 isRunning。'
          ],
          rescueScaffold: `
const input = document.getElementById('minutesInput');
const timeDisplay = document.getElementById('timeDisplay');
const startBtn = document.getElementById('startBtn');

let timer = null;
let totalTime = 25 * 60;
let timeLeft = totalTime;

function updateDisplay() {
  const min = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const sec = String(timeLeft % 60).padStart(2, '0');
  timeDisplay.textContent = \`\${min}:\${sec}\`;
}

startBtn.addEventListener('click', () => {
  totalTime = Number(input.value || 25) * 60;
  timeLeft = totalTime;
  updateDisplay();

  clearInterval(timer);
  timer = setInterval(() => {
    timeLeft--;
    updateDisplay();
    if (timeLeft <= 0) clearInterval(timer);
  }, 1000);
});

updateDisplay();`,
          validation: makeValidation({
            passMessage: '倒计时已经能跑起来了，下一步可以让圆环和时间同步。',
            failTitle: '这一关先把“读值 + 倒计时文本更新”做稳，不要提前做完整闭环。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('setInterval', 'scriptOnly', '还没有真正开始每秒更新'),
              includeRule('.value', 'scriptOnly', '还没有从输入框读取分钟数'),
              includeRule('padStart', 'scriptOnly', '时间格式还没补齐两位数')
            ],
            forbiddenRules: [
              forbidRule('strokeDashoffset', 'scriptOnly', '这一关先别做圆环联动'),
              forbidRule('AudioContext', 'scriptOnly', '这一关还没到提示音'),
              forbidRule('RESET', 'visibleDom', '这一关还没到重置按钮'),
              forbidRule('isRunning', 'scriptOnly', '这一关先别加状态锁')
            ]
          }),
          ai_constraint: '这一关只允许实现读取输入值与倒计时显示。禁止提前加入 SVG 进度联动、暂停恢复、重置或铃声。'
        },
        {
          title: 'Chapter 4：跨越千年的数学：光环联动算法',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这一章把时间和圆环真正连起来</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3">📐 把数学比例映射成视觉效果</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">只要先算出圆环总周长，再根据剩余时间比例计算 dashoffset，进度环就能随着时间缩短。</p>
                <p class="text-zinc-400 text-sm leading-relaxed">这一关只处理圆环联动，不做 RESET、暂停和提示音。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：<circle>',
              url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Element/circle',
              note: '帮助理解半径与圆周长。'
            },
            {
              title: 'MDN 官方：SVG Element Reference',
              url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Element',
              note: '理解 SVG 图形控制的上下文。'
            }
          ],
          guidedBuild: [
            '为高亮圆环设置可选中的 id。',
            '计算 circumference = 2 * Math.PI * r。',
            '初始化 strokeDasharray。',
            '每次倒计时更新时按剩余比例更新 strokeDashoffset。'
          ],
          checkpoint: [
            '圆环是否会随着时间同步减少？',
            '开始时是否是完整圆环？',
            '结束时是否接近消失？'
          ],
          deliverable: '完成倒计时文本和 SVG 圆环联动。',
          quiz: {
            question: '如果我们想计算出半径(r)为 110 的 SVG 圆形的总周长，应该使用哪个数学公式？',
            options: ['r * r', '2 * Math.PI * r', 'Math.PI * r * r (求面积)'],
            answer: '2 * Math.PI * r',
            explanation: '这里需要的是圆周长，不是面积。'
          },
          promptTemplate: [
            '请在已有倒计时逻辑基础上，只补第4关 SVG 联动：使用半径 r=110 计算圆周长 circumference = 2 * Math.PI * r，把高亮圆环的 strokeDasharray 设为 circumference，并在倒计时更新时按 (1 - timeLeft / totalTime) * circumference 计算 strokeDashoffset。',
            '不要加入 RESET、铃声、isRunning、AudioContext。目标只有一个：让圆环随时间同步减少。'
          ],
          fallbackPrompt: [
            '请只修复第4关：必须出现 Math.PI、strokeDasharray、strokeDashoffset，并把它们真正接到倒计时更新逻辑里。先不要实现 RESET、铃声和 isRunning。'
          ],
          repairPrompt: [
            '不要重写整页，只在现有倒计时逻辑上补充：circumference 计算、strokeDasharray 初始化、strokeDashoffset 按剩余时间比例更新。不要添加 RESET、提示音或状态锁。'
          ],
          rescueScaffold: `
const ring = document.getElementById('progressRing');
const r = 110;
const circumference = 2 * Math.PI * r;
ring.style.strokeDasharray = circumference;
ring.style.strokeDashoffset = 0;

function updateRing() {
  const progress = 1 - timeLeft / totalTime;
  ring.style.strokeDashoffset = progress * circumference;
}
`,
          validation: makeValidation({
            passMessage: '圆环和时间已经联动，下一步可以把暂停、重置和提示音收口。',
            failTitle: '这一关只做圆环联动，请把数学和视觉先连稳。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('Math.PI', 'scriptOnly', '还没有计算圆环周长'),
              includeRule('strokeDasharray', 'scriptOnly', '还没有初始化圆环总长度'),
              includeRule('strokeDashoffset', 'scriptOnly', '还没有让圆环跟时间联动')
            ],
            forbiddenRules: [
              forbidRule('AudioContext', 'scriptOnly', '这一关还没到提示音'),
              forbidRule('RESET', 'visibleDom', '这一关还没到重置按钮'),
              forbidRule('isRunning', 'scriptOnly', '这一关先别做状态锁')
            ]
          }),
          ai_constraint: '这一关是数学映射到视觉的单一目标关。只能处理圆环周长和 dashoffset 联动，不能提前做最终闭环。'
        },
        {
          title: 'Chapter 5：状态机锁与沉浸闭环',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 最后一章把它收口成真正可用的小应用</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3">🔒 这一步决定它是不是“真成品”</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">你现在要补齐四件事：只能有一个定时器、支持 START / PAUSE、支持 RESET、结束时能可靠响一声。</p>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">提示音必须基于用户手势解锁音频环境，不能等时间结束才第一次初始化音频。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：Window.clearInterval()',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/clearInterval',
              note: '理解为什么暂停和结束时必须清理定时器。'
            },
            {
              title: 'MDN 官方：Window.setTimeout()',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout',
              note: '理解和 setInterval 的区别。'
            }
          ],
          guidedBuild: [
            '增加 isRunning 状态锁。',
            '把 START 做成 START / PAUSE 切换。',
            '加入 RESET 按钮，恢复时间和圆环。',
            '在第一次点击 START 时创建或 resume AudioContext。',
            '时间归零时播放短 beep。'
          ],
          checkpoint: [
            '连续点 START 时是否仍然只有一个定时器？',
            'PAUSE 后是否真的停止？',
            'RESET 后时间和圆环是否恢复？',
            '时间归零时是否能稳定发声？'
          ],
          deliverable: '完成一个可直接运行并可部署的番茄时钟成品。',
          quiz: {
            question: '当番茄时钟被暂停或结束时，我们为什么必须调用 clearInterval()？',
            options: ['为了让按钮颜色更好看', '为了停止已经启动的重复计时器，避免后台继续执行', '为了读取输入框的新数值'],
            answer: '为了停止已经启动的重复计时器，避免后台继续执行',
            explanation: 'clearInterval 是暂停、结束和重置都必须考虑的核心。'
          },
          promptTemplate: [
            '请基于当前番茄时钟代码完成最终稳定成品，不要重写整页结构。必须保留并正确使用这些元素 id：minutesInput、timeDisplay、progressRing、startBtn、resetBtn。',
            '要求：1）点击 START 开始；2）再次点击变成 PAUSE 并暂停；3）RESET 恢复到输入框对应的初始时间；4）progressRing 跟随时间推进；5）只能有一个定时器在运行，必须使用 isRunning 与 clearInterval；6）结束提示音不要依赖远程 new Audio() 临时播放，请使用 Web Audio API，在第一次用户点击 START 时创建或恢复 AudioContext，时间归零时播放一个短 beep；7）可以加一个卡片高亮结束反馈；8）输出完整可运行 HTML。'
          ],
          fallbackPrompt: [
            '请不要重写整个页面，只在现有结构上补完最终闭环。重点修复：START/PAUSE 切换、RESET、单一定时器、progressRing 联动，以及基于用户手势解锁的 Web Audio API beep 提示音。'
          ],
          repairPrompt: [
            '保持现有 id 和布局不变，只补齐：isRunning 状态锁、START/PAUSE、RESET、clearInterval 清理、AudioContext 在 startBtn 点击事件内初始化或 resume、结束时播放 beep。'
          ],
          rescueScaffold: `
let timer = null;
let isRunning = false;
let audioCtx = null;

function ensureAudioReady() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playBeep() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 880;
  gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.35);
}
`,
          validation: makeValidation({
            passMessage: '番茄时钟已经具备完整闭环，可以直接运行和部署。',
            failTitle: '最后一关的目标是稳定成品，请补齐暂停、重置、单一定时器和可靠提示音。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('minutesInput', 'global', '输入框 id 不能丢'),
              includeRule('timeDisplay', 'global', '时间显示节点 id 不能丢'),
              includeRule('progressRing', 'global', '圆环节点 id 不能丢'),
              includeRule('startBtn', 'global', '开始按钮 id 不能丢'),
              includeRule('resetBtn', 'global', '重置按钮 id 不能丢'),
              includeRule('isRunning', 'scriptOnly', '还没有状态锁'),
              includeRule('clearInterval', 'scriptOnly', '还没有清理定时器'),
              includeRule('AudioContext', 'scriptOnly', '还没有使用 Web Audio API'),
              includeRule('resume', 'scriptOnly', '还没有处理音频上下文恢复'),
              includeRule('startBtn.addEventListener', 'scriptOnly', '需要在按钮点击里初始化或恢复音频'),
              includeRule('strokeDashoffset', 'scriptOnly', '圆环联动不能丢')
            ],
            forbiddenRules: [
              forbidRule('const audioCtx = new AudioContext()', 'scriptOnly', 'AudioContext 不能在全局直接初始化'),
              forbidRule('const audioCtx=new AudioContext()', 'scriptOnly', 'AudioContext 不能在全局直接初始化')
            ]
          }),
          ai_constraint: '这是最终交付关。禁止删掉既有 id，禁止换成一次性写死页面。必须做成稳定、可暂停、可重置、可发出提示音的完整番茄时钟。特别要求：AudioContext 的初始化或 resume() 必须写在 startBtn 的 click 事件监听器内部，绝不能写在全局作用域。'
        }
      ]
    },

    ai_vtuber: {
      title: '手搓虚拟主播：大模型与音视频流',
      icon: '🎙️',
      isPro: true,
      finalGoal: '学完后，学生应能完成一个可直接部署为网页、并能挂进 OBS Browser Source 的虚拟主播页面：具备配置面板填写真实 API、流式文本输出、原生语音播报、状态同步、WebSocket真实消息队列防崩，以及普通模式 / 绿幕模式切换。默认建议在 Chromium 桌面端完成课程。',
      engineHints: {
        validationMode: 'scoped-rules',
        stripCommentsBeforeValidate: true,
        preferRepairOverRewrite: true,
        rescueAfter: 2
      },
      steps: [
        {
          title: '序章：架构全景——什么是真正商用的 AI 虚拟主播？',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 在写下第一行代码前，先建立全局视野</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">00</span>
              <div class="ebook-content">
                <div class="action-box">
                    <h4 class="text-blue-400 font-bold mb-3 flex items-center gap-2">🗺️ 俯瞰全貌：拆解 AI 虚拟主播</h4>
                    <p class="text-zinc-300 text-sm mb-2">对于零基础的同学来说，不要被“人工智能”、“音视频流”这些词汇吓倒。一个真正能在 B站/抖音 开播的 AI 虚拟主播，本质上只需要由前端网页把四个积木拼在一起：</p>
                    <ul class="guide-list mt-3">
                        <li><b>1. 躯壳 (UI层)：</b> 用网页画出的分屏界面（左边放虚拟形象，右边放聊天消息）。</li>
                        <li><b>2. 大脑 (LLM层)：</b> 接入云端大模型（如 DeepSeek）的 API，让主播拥有灵魂和对话能力。</li>
                        <li><b>3. 嘴巴 (TTS层)：</b> 使用浏览器自带的文本转语音技术，让文字变成真正的声音。</li>
                        <li><b>4. 耳朵 (WS层)：</b> 通过 WebSocket 实时接收直播间的观众弹幕，实现互动。</li>
                    </ul>
                </div>
                <div class="warning-box">
                    <h4 class="text-amber-500 font-bold mb-2 flex items-center gap-2">🚀 你的首个任务：搭建地基</h4>
                    <p class="text-zinc-300 text-sm mb-2">千里之行始于足下。本章不需要写复杂的逻辑，只需要建立一个最干净的 HTML5 网页骨架，并且引入样式库 <code>TailwindCSS</code>，为下一章的 UI 搭建做好准备。</p>
                </div>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：HTML 基础',
              url: 'https://developer.mozilla.org/zh-CN/docs/Learn/Getting_started_with_the_web/HTML_basics',
              note: '零基础同学必读：了解网页的基本结构。'
            }
          ],
          guidedBuild: [
            '创建一个标准的 HTML5 文件结构（包含 html, head, body）。',
            '在 <head> 中添加 <title>虚拟主播控制台</title>。',
            '引入 TailwindCSS 的 CDN 脚本，准备后续开发。'
          ],
          checkpoint: [
            '是否包含了 DOCTYPE 声明？',
            '是否有基础的 HTML 骨架标签？',
            '是否成功引入了 TailwindCSS？'
          ],
          deliverable: '完成项目初始化：一个包含 TailwindCSS 的空白 HTML5 骨架。',
          quiz: {
            question: '在我们要开发的 AI 虚拟主播架构中，哪一项技术是用来充当主播“耳朵”（实时接收观众弹幕）的？',
            options: ['CSS Grid (网格布局)', 'WebSocket (实时双向通讯)', 'Web Speech API (语音合成)'],
            answer: 'WebSocket (实时双向通讯)',
            explanation: 'WebSocket 提供了全双工的实时通信能力，最适合用来接收源源不断的直播间弹幕数据。'
          },
          promptTemplate: [
            '我是一个零基础新手，请帮我初始化一个最干净的 HTML5 网页骨架。',
            '要求包含 <!DOCTYPE html>, <html>, <head>, <body>，页面 <title> 设为“虚拟主播控制台”。并在 <head> 中通过 <script src="https://cdn.tailwindcss.com"></script> 引入 TailwindCSS。<body> 中暂时写一句“环境准备就绪”即可。不要写任何复杂的业务代码。'
          ],
          fallbackPrompt: [
            '你写的代码超纲了，这会吓到零基础学习者。请退回序章：只保留最基础的 HTML5 骨架、title 和 TailwindCSS 引入，删除所有其他 UI 和 JS 逻辑。'
          ],
          repairPrompt: [
            '清理掉多余的代码，只保留包含 TailwindCSS 引入的 HTML5 基础骨架。'
          ],
          rescueScaffold: `<!DOCTYPE html>
<html lang="zh">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>虚拟主播控制台</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-zinc-950 text-white flex items-center justify-center min-h-screen">
  <h1 class="text-2xl font-bold">环境准备就绪，准备开始开发！</h1>
</body>
</html>`,
          validation: makeValidation({
            passMessage: '太棒了！地基已经打好，架构全景也已烂熟于心，我们开始盖第一层楼（搭建 UI）吧！',
            failTitle: '请检查是否包含了完整的 HTML5 骨架，并引入了 TailwindCSS。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('<!DOCTYPE html>', 'global', '需要声明 HTML5 文档类型'),
              includeRule('tailwindcss.com', 'global', '需要引入 TailwindCSS')
            ],
            forbiddenRules: [
              forbidRule('fetch(', 'scriptOnly', '这一关只是准备环境，还不需要发请求'),
              forbidRule('setInterval', 'scriptOnly', '还没到打字机环节')
            ]
          }),
          ai_constraint: '这是第0关序章，只能输出最基础的 HTML5 骨架和 TailwindCSS 引入。绝对不要输出任何业务逻辑（如打字机、API调用或分栏布局）。'
        },
        {
          title: '第一章：先把主播“站起来”——分屏 UI、消息区与打字机特效',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这一章先把页面骨架搭稳，再做打字机效果</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <div class="ebook-image-box">
                  <img src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="Cyber UI" class="absolute inset-0 w-full h-full object-cover opacity-60">
                </div>
                <h4 class="text-xl font-black text-white mb-3 flex items-center gap-2"><span class="text-cyan-500">🖥️</span> 先搭出主播舞台</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">一个可用的虚拟主播页面，至少要有四块区域：左侧主播区、右侧消息流、顶部状态栏、底部控制区。先把“壳”做稳，后面所有能力才能往上叠。</p>
              </div>
            </div>
            <div class="ebook-page">
              <span class="page-num">02</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3 flex items-center gap-2"><span class="text-teal-400">⌨️</span> 为什么要做打字机效果？</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">打字机效果让用户看到：系统正在持续输出，而不是卡死了。这会成为后面大模型流式响应的视觉基础。这一章先用本地固定文本完成测试。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：CSS grid layout',
              url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout',
              note: '最适合做左右分栏虚拟主播界面。'
            },
            {
              title: 'MDN 官方：Window.setInterval()',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval',
              note: '理解打字机逐字更新。'
            }
          ],
          guidedBuild: [
            '创建全屏根容器。',
            '使用 CSS Grid 做左右分栏。',
            '顶部放状态栏，底部放输入区。',
            '右侧创建可滚动消息区。',
            '写打字机函数逐字更新同一个 AI 消息节点。'
          ],
          checkpoint: [
            '页面是否已经形成左右分栏？',
            '消息区是否可以独立滚动？',
            'AI 回复是否在同一个节点里逐字增长？'
          ],
          deliverable: '完成一个可演示的虚拟主播基础 UI 与打字机效果。',
          quiz: {
            question: 'CSS 中用于实现复杂二维布局（如左侧虚拟形象面板、右侧聊天流）的现代网格系统叫什么？',
            options: ['CSS Flexbox', 'CSS Grid', 'CSS Float'],
            answer: 'CSS Grid',
            explanation: '虚拟主播页面是典型二维布局，Grid 更适合做整体骨架。'
          },
          promptTemplate: [
            '请在不接入任何后端接口的前提下，只完成虚拟主播第1关基础壳：使用 CSS Grid 做左右分栏，左侧为主播形象区，右侧为消息区，顶部加状态栏，底部加一个基础输入区。',
            '再写一个手写打字机函数，用 setInterval 在同一个 AI 消息节点里逐字显示一段固定文本，并让消息区自动滚动到底部。不要写 fetch、speechSynthesis、WebSocket。'
          ],
          fallbackPrompt: [
            '请回到第1关，只保留左右分栏 UI、状态栏、输入区、消息区和打字机函数。删除 fetch、TTS、WebSocket 与直播逻辑。'
          ],
          repairPrompt: [
            '保持现有页面结构，只修复成第1关要求：左右分栏、顶部状态栏、底部输入区、可滚动消息区、打字机逐字更新同一条消息。删除 fetch、speechSynthesis 和 WebSocket。'
          ],
          rescueScaffold: `
<div class="app grid grid-cols-[320px_1fr] min-h-screen bg-zinc-950 text-white">
  <aside id="avatarPanel" class="border-r border-zinc-800 p-6">主播区</aside>
  <section class="flex flex-col min-h-screen">
    <header class="h-14 border-b border-zinc-800 px-6 flex items-center">Idle</header>
    <main id="messageList" class="flex-1 overflow-y-auto p-6"></main>
    <footer class="border-t border-zinc-800 p-4">输入区</footer>
  </section>
</div>
<script>
function typewriter(targetEl, text, speed = 24) {
  let i = 0;
  const timer = setInterval(() => {
    targetEl.textContent += text[i] || '';
    i++;
    const list = document.getElementById('messageList');
    if (list) list.scrollTop = list.scrollHeight;
    if (i >= text.length) clearInterval(timer);
  }, speed);
}
</script>`,
          validation: makeValidation({
            passMessage: '基础舞台已经搭稳，可以开始接真实大模型输出了。',
            failTitle: '这一关只做 UI + 打字机，不要提前接入后端、语音或 WebSocket。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('grid', 'global', '左右分栏还没搭起来'),
              includeRule('setInterval', 'scriptOnly', '还没有打字机逐字更新'),
              includeRule('scrollTop', 'scriptOnly', '还没有自动滚动到底部'),
              includeRule('message', 'global', '消息区结构还不够明显')
            ],
            forbiddenRules: [
              forbidRule('fetch(', 'scriptOnly', '这一关还不能接后端接口'),
              forbidRule('speechSynthesis', 'scriptOnly', '这一关还不能接 TTS'),
              forbidRule('WebSocket', 'scriptOnly', '这一关还不能接实时消息')
            ]
          }),
          ai_constraint: '这一关只允许做 UI 骨架、消息渲染和打字机输出。绝不能提前接入大模型、语音或实时消息。'
        },
        {
          title: '第二章：接入真实的 AI 大脑——API注册、计费与流式输出',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这一章教你如何在现实中拿到大模型接口</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <div class="action-box">
                    <h4 class="text-blue-400 font-bold mb-3 flex items-center gap-2">🔑 现实断层：你需要一把真实的 API 钥匙</h4>
                    <p class="text-zinc-300 text-sm mb-2">你的页面现在没有“大脑”。真实开发中，我们绝不能把密码写死在代码里。你需要去注册平台获取 Key，然后在网页的“设置面板”里填入。</p>
                    <p class="text-zinc-300 font-bold text-sm mt-4 mb-2">👉 步骤指南（推荐 DeepSeek 或 硅基流动）：</p>
                    <ol class="guide-list">
                        <li>浏览器访问 <code>platform.deepseek.com</code> 或 <code>cloud.siliconflow.cn</code> 并注册账号。</li>
                        <li>按照国内法规，你需要完成<b>实名认证</b>。</li>
                        <li>进入【API Keys】菜单，点击【创建 API Key】。</li>
                        <li>你会得到一串 <code>sk-xxxxxx</code> 的字符串，<b>立刻复制它</b>（它只会显示一次）。</li>
                    </ol>
                </div>
                <div class="warning-box">
                    <h4 class="text-amber-500 font-bold mb-2 flex items-center gap-2">💰 避坑必读：关于计费与安全</h4>
                    <p class="text-zinc-300 text-sm mb-2">真实的 AI 接口按 <b>Token (词数)</b> 计费的。新注册通常送体验额度。</p>
                    <ul class="guide-list">
                        <li><b>安全警告：</b> 绝对不要把你的 <code>sk-xxx</code> 随便发给别人！这也是为什么我们需要在 UI 上提供一个密码框，把 Key 保存在你电脑本地浏览器里。</li>
                    </ul>
                </div>
              </div>
            </div>
            <div class="ebook-page">
              <span class="page-num">02</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3 flex items-center gap-2"><span class="text-indigo-400">🌊</span> 让 AI 的话“流”出来</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">配置好密钥后，用户发送消息时，我们要通过 <code>fetch</code> 和 <code>getReader()</code> 逐块读取响应，持续更新当前的 AI 节点。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：localStorage',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage',
              note: '前端如何安全地将配置保存在本地浏览器。'
            },
            {
              title: 'MDN 官方：ReadableStream.getReader()',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream/getReader',
              note: '理解如何逐块读取流式响应。'
            }
          ],
          guidedBuild: [
            '去 AI 平台注册并复制你的 API Key。',
            '在页面顶部生成一个【配置面板 UI】(包含 API Key 输入框和保存按钮)，保存到 localStorage。',
            '发起 fetch 请求时，从 localStorage 读取 Key，放在 Authorization 请求头里。',
            '用 response.body.getReader() 逐块读取返回的流式内容。',
            '持续更新同一个 AI 回复节点。'
          ],
          checkpoint: [
            '页面上是否有地方可以输入 API Key 并保存？',
            '填写 Key 后，AI 回复是否是流式，而不是一次性返回？'
          ],
          deliverable: '完成带配置面板的真实 AI 流式对话。',
          quiz: {
            question: '将 API Key 发送给大模型服务商时，通常应该把它放在 Fetch 请求的哪个部分？',
            options: ['URL 查询参数 (如 ?key=...)', 'Headers 请求头的 Authorization 字段中', '请求体 (Body) 里面'],
            answer: 'Headers 请求头的 Authorization 字段中',
            explanation: '标准的 RESTful 大模型接口都要求将密钥通过 Headers 传递以保证安全。'
          },
          promptTemplate: [
            '请在现有页面基础上，只补第2关真实大模型接入。非常重要：首先要在页面显眼处生成一个【配置面板 UI】，包含一个 API Key 输入框和一个保存按钮，将用户的密钥保存到 localStorage。',
            '用户发送消息时，读取 localStorage 中的 API Key，带入 fetch 请求头中，调用大模型接口（默认以 OpenAI 格式接口为例，Endpoint使用 https://api.deepseek.com/chat/completions 占位）。',
            '要求用 fetch + response.body.getReader() 逐块读取流式响应，并持续更新当前的 AI 回复节点。不要写 speechSynthesis 和 WebSocket。'
          ],
          fallbackPrompt: [
            '请修复：必须提供一个可以输入并保存 API Key 到 localStorage 的界面。必须用 response.body.getReader() 和 TextDecoder 持续更新流式文本，不要偷换成 response.json() 一次性返回。'
          ],
          repairPrompt: [
            '保持现有 UI 结构，新增一个保存 API Key 的配置面板 UI (用到 localStorage)。发送消息时用 fetch 请求，并用 reader 逐块解码，流式更新 AI 消息。不要接 TTS 或 WebSocket。'
          ],
          rescueScaffold: `
const saveBtn = document.getElementById('saveKeyBtn');
const keyInput = document.getElementById('apiKeyInput');
if(saveBtn && keyInput) {
  saveBtn.onclick = () => localStorage.setItem('apiKey', keyInput.value);
  keyInput.value = localStorage.getItem('apiKey') || '';
}

async function streamReply(messages, targetEl) {
  const apiKey = localStorage.getItem('apiKey');
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${apiKey}\`
    },
    body: JSON.stringify({ model: 'deepseek-chat', messages, stream: true })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    // 简化处理，真实需要正则解析 data: {...}
    const chunk = decoder.decode(value, { stream: true });
    targetEl.textContent += chunk; 
  }
}
`,
          validation: makeValidation({
            passMessage: '流式大模型大脑已经连通，并且密码存在本地了！可以开始让主播开口说话。',
            failTitle: '请检查是否生成了配置面板，并且是否是真正的流式输出。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('localStorage', 'scriptOnly', '还没有保存密钥到本地'),
              includeRule('fetch(', 'scriptOnly', '还没有发起请求'),
              includeRule('getReader()', 'scriptOnly', '还没有逐块读取流式响应'),
              includeRule('Authorization', 'scriptOnly', '请求头中没有 Authorization 字段')
            ],
            forbiddenRules: [
              forbidRule('speechSynthesis', 'scriptOnly', '这一关还不能接 TTS'),
              forbidRule('WebSocket', 'scriptOnly', '这一关还不能接实时互动')
            ]
          }),
          ai_constraint: '这一关必须必须实现前端存储密钥的设置UI，和真实的大模型流式请求。禁止将 API_KEY 硬编码死等用户改代码。禁止接入 TTS。'
        },
        {
          title: '第三章：让主播“开口说话”——原生 TTS 与参数控制',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这一章让文字变成声音，但先求稳</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3 flex items-center gap-2"><span class="text-pink-500">🎧</span> 让文字变成语音</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">真正的商业主播会买几千块的 TTS 服务，但前端可以使用完全免费的 <b>Web Speech API</b>，调用的是你当前系统自带的离线语音引擎。</p>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">关键是封装 <code>speak(text)</code> 函数，并把音调(pitch)调高一点，听起来更萌。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：SpeechSynthesisUtterance',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance',
              note: '理解 text、voice、pitch、rate。'
            }
          ],
          guidedBuild: [
            '封装 speak(text) 函数。',
            '尝试选择中文 voice。',
            '设置 lang、pitch、rate。',
            '在 AI 大模型一句话输出完成后，将完整句子传给 speak() 播报。'
          ],
          checkpoint: [
            '大模型回复后，电脑是否能发出声音？',
            '没有中文 voice 时是否做了降级提示？'
          ],
          deliverable: '完成稳定的原生 TTS 发声。',
          quiz: {
            question: '在 Web Speech API 中，真正代表“一次待播报语音请求”的对象是什么？',
            options: ['SpeechSynthesisUtterance', 'AudioContext', 'ReadableStream'],
            answer: 'SpeechSynthesisUtterance',
            explanation: '每一次要说的话都会被封装成一个 utterance 对象。'
          },
          promptTemplate: [
            '请在现有代码基础上，只补第3关浏览器原生 TTS：封装 speak(text) 函数，使用 speechSynthesis 和 SpeechSynthesisUtterance；代码需自动寻找系统中可用的中文 Voice。',
            '请把 AI 流式回复彻底结束后得到的完整文本，交给 speak(text) 播报。',
            '注意：不用做说话状态的视觉动画，也不要接 WebSocket。'
          ],
          fallbackPrompt: [
            '请修复第3关：确保使用了 speechSynthesis，且在流式输出彻底结束后才触发语音播报。不要写动画同步或 WebSocket。'
          ],
          repairPrompt: [
            '保持现有逻辑，只补充 speak(text) 函数：创建 SpeechSynthesisUtterance、选择中文 voice，在大模型请求结束后调用播报。不要接 WebSocket。'
          ],
          rescueScaffold: `
function speak(text) {
  if (!('speechSynthesis' in window)) return false;

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices() || [];
  const zhVoice = voices.find(v => (v.lang || '').toLowerCase().includes('zh'));

  utterance.lang = zhVoice?.lang || 'zh-CN';
  utterance.voice = zhVoice || null;
  utterance.pitch = 1.3;
  utterance.rate = 1.05;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return !!zhVoice;
}
`,
          validation: makeValidation({
            passMessage: '主播已经能发声，下一步可以把状态和动画同步起来。',
            failTitle: '这一关要的是稳定的原生 TTS，不要提前做动画同步或 WebSocket。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('speechSynthesis', 'scriptOnly', '还没有接浏览器语音合成'),
              includeRule('SpeechSynthesisUtterance', 'scriptOnly', '还没有创建播报对象'),
              includeRule('voice', 'scriptOnly', '还没有尝试选择 voice'),
              includeRule('pitch', 'scriptOnly', '还没有设置音调')
            ],
            forbiddenRules: [
              forbidRule('onstart', 'scriptOnly', '这一关先不要做动画同步'),
              forbidRule('onend', 'scriptOnly', '这一关先不要做动画同步'),
              forbidRule('WebSocket', 'scriptOnly', '这一关还不能接实时互动')
            ]
          }),
          ai_constraint: '只实现基础的原生 TTS 播报，不碰状态同步动画，不碰直播数据流。'
        },
        {
          title: '第四章：让主播“活起来”——事件驱动的视觉同步',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 让嘴巴跟着声音动，拒绝虚假延迟</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <h4 class="text-xl font-black text-white mb-3 flex items-center gap-2"><span class="text-green-500">🎭</span> 拒绝“假同步”</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">写 setTimeout 去猜测语音放完会很快脱节。正确做法是监听语音引擎的 <code>onstart</code> (开始发声) 和 <code>onend</code> (结束发声) 事件，控制主播头像的高亮特效。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：SpeechSynthesisUtterance end event',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/end_event',
              note: '学习如何在结束时恢复状态。'
            }
          ],
          guidedBuild: [
            '给主播区写一个 speaking-glow 动画类。',
            '顶部状态栏显示 Idle / Speaking。',
            '在 utterance.onstart 里开启动画并切到 Speaking。',
            '在 onend 和 onerror 里恢复 Idle。'
          ],
          checkpoint: [
            '发出声音的瞬间头像会发光吗？声音停止的瞬间光会消失吗？'
          ],
          deliverable: '完成基于语音底层事件驱动的音画同步。',
          quiz: {
            question: '监听语音合成开始和结束，从而同步控制 UI 动画与状态栏，最关键的做法是什么？',
            options: ['写两个 setTimeout', '监听 utterance 的 onstart / onend', '每隔 1 秒轮询一次'],
            answer: '监听 utterance 的 onstart / onend',
            explanation: '可靠的同步来自语音事件本身，而不是猜测多久说完。'
          },
          promptTemplate: [
            '请在现有 speak(text) 函数基础上，补齐第4关视觉同步：给主播头像区增加说话高亮的 CSS 动画类。必须使用 utterance.onstart 触发高亮状态，使用 utterance.onend 和 onerror 恢复安静状态。',
            '绝对禁止使用 setTimeout 假装同步。不涉及 WebSocket。'
          ],
          fallbackPrompt: [
            '请修复第4关：必须基于 utterance.onstart / onend / onerror 做 UI 同步，严禁猜测时长。'
          ],
          repairPrompt: [
            '不要改动 TTS 主逻辑，只在现有 utterance 上补上 onstart / onend / onerror，同步主播区 classList 和顶部状态栏文字。不要接 WebSocket。'
          ],
          rescueScaffold: `
const statusText = document.getElementById('statusText');
const avatarPanel = document.getElementById('avatarPanel');

function bindSpeechState(utterance) {
  utterance.onstart = () => {
    statusText.textContent = 'Speaking';
    avatarPanel.classList.add('speaking-glow');
  };

  const restore = () => {
    statusText.textContent = 'Idle';
    avatarPanel.classList.remove('speaking-glow');
  };

  utterance.onend = restore;
  utterance.onerror = restore;
}
`,
          validation: makeValidation({
            passMessage: '主播现在已经会“说话时进入状态”，下一步可以接实时互动。',
            failTitle: '这一关必须用语音事件驱动同步，不能用 setTimeout 假装结束。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('onstart', 'scriptOnly', '还没有监听开始发声'),
              includeRule('onend', 'scriptOnly', '还没有监听结束发声'),
              includeRule('classList', 'scriptOnly', '还没有切换主播区状态类')
            ],
            forbiddenRules: [
              forbidRule('WebSocket', 'scriptOnly', '这一关还不能接实时互动'),
              forbidRule('pendingQueue', 'scriptOnly', '这一关还没到队列层')
            ]
          }),
          ai_constraint: '严格要求使用语音事件钩子来控制 DOM 样式类，不改动大模型请求逻辑。'
        },
        {
          title: '第五章：真实直播流架构揭秘——WebSocket与弹幕队列',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 这是决定你的产品能不能拿出去商用的核心关卡</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <div class="action-box">
                    <h4 class="text-blue-400 font-bold mb-3 flex items-center gap-2">📡 现实架构：前端怎么拿到直播间的弹幕？</h4>
                    <p class="text-zinc-300 text-sm mb-2">B站、抖音有反爬虫机制，前端<b>绝对不能直接连接</b>大厂弹幕服务器！</p>
                    <ul class="guide-list">
                        <li><b>步骤1：</b> 用电脑运行开源的“弹幕监听工具”抓包。</li>
                        <li><b>步骤2 (中转)：</b> 该工具在本地启动 WebSocket 服务（如 <code>ws://127.0.0.1:8080</code>）。</li>
                        <li><b>步骤3：</b> 你这个网页连上本地中转，接收干净数据。</li>
                    </ul>
                    <p class="text-zinc-400 text-sm mt-3 italic">为了快速测试，我们提供了一个公共 Echo 墙 <code>wss://echo.websocket.events</code>。你在网页连上它发消息，它会原样弹回，完美模拟有观众发弹幕的场景！</p>
                </div>
                <h4 class="text-xl font-black text-white mb-3 flex items-center gap-2"><span class="text-indigo-400">🧹</span> 排队 (FIFO) 是防崩命门</h4>
                <p class="text-zinc-400 text-sm leading-relaxed mb-3">如果 1 秒进 20 条弹幕，并发请求大模型会被限流，TTS 也会电音。收到消息进 <code>pendingQueue</code>，上一条彻底结束再 <code>shift()</code> 下一条。</p>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'MDN 官方：The WebSocket API',
              url: 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API',
              note: '理解双向实时通信。'
            }
          ],
          guidedBuild: [
            '在【配置面板 UI】中，新增 WebSocket 地址输入框（默认 wss://echo.websocket.events）。',
            '写代码连接该 WS，在 onmessage 中接收并清洗文本。',
            '将文本 push 到 pendingQueue 数组中。',
            '实现 processQueue()：如果处理中则 return；否则 shift 出第一条交给 AI。'
          ],
          checkpoint: [
            '设置面板里是否有 WebSocket 输入框？',
            '连上测试服后快速发送5条，主播是否会排队播报，不串音？'
          ],
          deliverable: '完成防并发的弹幕队列与 WS 接入模块。',
          quiz: {
            question: '为什么收到实时消息后，不能每来一条就立刻让模型回复并同时播报？',
            options: ['因为 WebSocket 太慢', '因为并发会让模型、消息流和语音播放互相打架，所以要排队处理', '因为浏览器不支持多条消息'],
            answer: '因为并发会让模型、消息流和语音播放互相打架，所以要排队处理',
            explanation: '队列不是可选优化，而是互动主播稳定运行的核心。'
          },
          promptTemplate: [
            '请在现有页面基础上，只补第5关：在配置面板中增加 WebSocket 地址输入框（默认填入 wss://echo.websocket.events），提供连接/断开按钮。',
            '收到 WS 消息后先做文本清洗，再 push 到一个 FIFO 队列 pendingQueue。',
            '请**务必直接使用**以下异步队列骨架来处理消息，只需填补 TODO：\n\\`\\`\\`javascript\nlet pendingQueue = [];\nlet isProcessing = false;\nasync function processQueue() {\n  if(isProcessing || pendingQueue.length === 0) return;\n  isProcessing = true;\n  // TODO 1: 使用 shift() 取出 pendingQueue 第一条消息\n  // TODO 2: 将该消息发给大模型接口，等待打字机流式输出与 speak() 语音播报彻底完成\n  // TODO 3: 彻底完成后将 isProcessing 设为 false，并再次调用 processQueue() 处理下一条\n}\n\\`\\`\\`'
          ],
          fallbackPrompt: [
            '请修复：必须在设置面板提供 WS URL 输入框。必须严格使用 `isProcessing` 锁和 `processQueue` 框架确保队列处理防并发死锁。'
          ],
          repairPrompt: [
            '不要改动外部骨架，在设置区增加 WebSocket 输入框，并补全 pendingQueue 排队逻辑和 processQueue，确保同一时间只处理一条消息。'
          ],
          rescueScaffold: `
let pendingQueue = [];
let isProcessing = false;

function enqueueMessage(text) {
  pendingQueue.push(text);
  processQueue();
}

async function processQueue() {
  if (isProcessing || pendingQueue.length === 0) return;
  isProcessing = true;

  const text = pendingQueue.shift();

  try {
    await handleIncomingMessage(text);
  } finally {
    isProcessing = false;
    processQueue();
  }
}
`,
          validation: makeValidation({
            passMessage: '队列层已经稳定，最后只差 OBS 挂载和交付收口。',
            failTitle: '这一关必须体现“接收 → 入队 → 顺序处理”，不要并发乱跑。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('WebSocket', 'scriptOnly', '还没有建立实时连接'),
              includeRule('wss://echo.websocket.events', 'global', '还没有配置公共测试服'),
              includeRule('pendingQueue', 'scriptOnly', '还没有显式的消息队列'),
              includeRule('processQueue', 'scriptOnly', '还没有顺序处理函数'),
              includeRule('shift', 'scriptOnly', '还没有从队头取消息处理')
            ],
            forbiddenRules: [
              forbidRule('#00FF00', 'global', '这一关还没到绿幕交付层'),
              forbidRule('OBS', 'visibleDom', '这一关先别做 OBS 收口')
            ]
          }),
          ai_constraint: '这一关是抗压核心。强制要求页面可配 WS 地址，强制实现单线程 FIFO 异步锁队列。绝不能大模型并发请求。'
        },
        {
          title: '第六章：上线交付——绿幕抠像与 OBS 挂载指南',
          content: ebookStyle + `
          <div class="scroll-hint">
            <span>👇 把代码变成真正可以接单上线的生产力工具</span>
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
          </div>
          <div class="ebook-container">
            <div class="ebook-page">
              <span class="page-num">01</span>
              <div class="ebook-content">
                <div class="action-box">
                    <h4 class="text-green-500 font-bold mb-3 flex items-center gap-2">🟩 实战交付：怎么把网页变成直播间图层？</h4>
                    <p class="text-zinc-300 text-sm mb-2">真正的游戏主播需要把你的主播“叠”在他们的游戏画面上，背景必须透明。</p>
                    <ul class="guide-list">
                        <li><b>网页端：</b> 加一个开关，点击后网页变成极其刺眼的 <b>纯绿色 (#00FF00)</b>。</li>
                        <li><b>OBS 挂载：</b> OBS 添加来源 -> <b>浏览器 (Browser Source)</b>，填入网页地址。</li>
                        <li><b>交互设置：</b> 右键来源选择 <b>【交互 (Interact)】</b>，此时会弹窗口，你可以在里面填入 API Key 和 WS 连上！</li>
                        <li><b>魔法抠像：</b> 右键来源 -> 滤镜 -> 效果滤镜加 <b>色度键 (Chroma Key)</b>，默认绿幕消失，虚拟主播完美融入！</li>
                    </ul>
                </div>
              </div>
            </div>
          </div>`,
          readings: [
            {
              title: 'OBS 官方：Browser Source 交互',
              url: 'https://obsproject.com/kb/browser-source',
              note: '极其重要：了解如何在 OBS 里交互网页表单（如输入 API Key）。'
            }
          ],
          guidedBuild: [
            '为页面增加一个显眼的【绿幕模式】开关。',
            '开启时，将根背景色强制设为 #00FF00，并隐藏配置面板。',
            '在页面显眼处，输出一份给用户的简短 OBS 挂载提示文本。'
          ],
          checkpoint: [
            '一键切绿幕是否好用？',
            '填写配置 -> 挂 OBS -> 交互填写 -> 抠像，全流程是否畅通？'
          ],
          deliverable: '完成支持绿幕抠像的商业级可交付版本。',
          quiz: {
            question: '在 OBS 中，想把网页作为一个图层加入场景，最合适添加的源是什么？',
            options: ['图像源', '浏览器源 (Browser Source)', '视频捕捉设备'],
            answer: '浏览器源 (Browser Source)',
            explanation: '最自然的接入方式就是 Browser Source。'
          },
          promptTemplate: [
            '请在现有页面基础上做最终交付版，不要推翻前面 5 关积累的核心能力。要求：1）增加醒目的 普通模式 / 绿幕模式 切换按钮；2）切绿幕时，网页根背景变为纯绿色 #00FF00，并隐藏配置面板，保证画面纯净；3）页面内生成一份供小白用户阅读的 OBS 浏览器源 (Browser Source) 挂载与右键【交互】填配置的短教程文本；',
            '请输出最终全量 HTML，目标是直接给真正的游戏主播实战带货用。'
          ],
          fallbackPrompt: [
            '请修复：只需要补齐绿幕模式切换逻辑 (#00FF00) 和说明文本，切记保留前面的 API 存储、TTS 和队列核心代码。'
          ],
          repairPrompt: [
            '保持现有功能不变，只补交付层：普通 / 绿幕模式切换、#00FF00 根背景和 OBS 交互操作说明清单。'
          ],
          rescueScaffold: `
const appRoot = document.getElementById('appRoot');
const modeToggle = document.getElementById('modeToggle');

modeToggle?.addEventListener('click', () => {
  const chroma = appRoot.dataset.mode === 'chroma';
  appRoot.dataset.mode = chroma ? 'normal' : 'chroma';
  appRoot.style.background = chroma ? '' : '#00FF00';
});
`,
          validation: makeValidation({
            passMessage: '虚拟主播已经具备可交付形态，可以部署后挂入 OBS 使用。',
            failTitle: '最后一关的目标是交付收口：普通/绿幕模式、OBS 检查清单。',
            rescueAfter: 2,
            mustIncludeRules: [
              includeRule('#00FF00', 'global', '绿幕模式的纯绿色背景还没出现'),
              includeRule('OBS', 'global', '还没有交付检查清单'),
              includeRule('localStorage', 'scriptOnly', '前面写的本地存密码不能丢'),
              includeRule('fetch(', 'scriptOnly', '大模型请求逻辑不能丢')
            ],
            forbiddenRules: []
          }),
          ai_constraint: '最终关交付收口。绝对禁止删减前5关辛苦写的密钥存储、大模型请求和队列逻辑，重点完成绿幕兼容。'
        }
      ]
    }
  }

  let count = 0
  for (const [key, data] of Object.entries(courseDatabase)) {
    await db.collection('courses').doc(key).set({
      ...data
    })
    count++
  }

  return {
    success: true,
    message: `太棒了！已成功将 ${count} 门彻底重构后的课程写入 courses 数据库中。本次不仅完美融合了保姆级真实注册/计费说明、强制配置面板UI与真实架构揭秘，还完全保留了最高级的 scoped validation 和引擎容错元数据，没有任何代码被截断！`
  }
}