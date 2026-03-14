import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const db = cloud.database()
  const uid = ctx.headers.authorization // 解析前端传来的 Token

  if (!uid) return { success: false, message: '非法请求：未登录' }

  const { courseId, step, code } = ctx.body

  try {
    // 数据持久化：更新或创建用户的实时进度 (使用 upsert)
    await db.collection('user_progress').where({ uid, courseId }).update({
      step,
      savedCode: code,
      updatedAt: Date.now()
    }, { upsert: true })

    return { success: true, message: '进度已安全同步至云端数据库' }
  } catch (err) {
    return { success: false, error: err.message }
  }
}