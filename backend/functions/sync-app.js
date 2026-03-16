import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const db = cloud.database()
  const uid = ctx.headers.authorization

  if (!uid) {
    return { success: false, message: '非法请求：未登录' }
  }

  const {
    courseId,
    step = 0,
    code = '',
    answer = '',
    completedLessons = {}
  } = ctx.body || {}

  if (!courseId) {
    return { success: false, message: '缺少课程 ID' }
  }

  try {
    await db.collection('user_progress').where({ uid, courseId }).update({
      step,
      savedCode: code,
      savedAnswer: answer,
      completedLessons,
      updatedAt: Date.now()
    }, { upsert: true })

    return { success: true, message: '学习进度已同步到云端' }
  } catch (error) {
    return { success: false, error: error.message }
  }
}
