import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const { messages = [] } = ctx.body || {}
  const apiKey = process.env.DEEPSEEK_API_KEY

  if (!apiKey) {
    return { success: false, error: '未配置 DeepSeek API Key' }
  }

  try {
    const res = await cloud.fetch({
      url: 'https://api.deepseek.com/chat/completions',
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      data: {
        model: 'deepseek-chat',
        messages,
        temperature: 0.7
      }
    })

    const reply = res.data?.choices?.[0]?.message?.content || 'AI 助教暂时没有返回内容。'
    return { success: true, reply }
  } catch (error) {
    return { success: false, error: 'AI 服务暂时不可用' }
  }
}
