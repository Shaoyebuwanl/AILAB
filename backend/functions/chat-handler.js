import cloud from '@lafjs/cloud'

export default async function (ctx) {
  // 现在只需要接收前端传来的完整聊天历史（包含了隐式指令）
  const { messages } = ctx.body
  const API_KEY = process.env.DEEPSEEK_API_KEY

  try {
    const res = await cloud.fetch({
      url: 'https://api.deepseek.com/chat/completions',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json'
      },
      data: {
        model: "deepseek-chat",
        messages: messages, // 直接转发给 AI
        temperature: 0.7
      }
    })

    const reply = res.data.choices[0].message.content
    return { success: true, reply }

  } catch (err) {
    return { success: false, error: "AI 服务暂时不可用" }
  }
}