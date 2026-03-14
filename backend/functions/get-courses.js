import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const db = cloud.database()
  const uid = ctx.headers.authorization
  const action = ctx.query.action || ctx.body?.action
  const courseId = ctx.query.id || ctx.body?.id

  // 1. 获取课程列表 (前端展示首页菜单)
  if (action === 'getList') {
    const res = await db.collection('courses').get()
    const courses = res.data || []

    const list = courses.map(c => ({
      id: c._id,
      icon: c.icon || '📦',
      title: c.title,
      isPro: c.isPro
    }))
    return { success: true, data: list }
  }

  // 2. 鉴权拦截
  if (!uid) return { success: false, message: '非法请求：未登录' }
  const userRes = await db.collection('users').doc(uid).get()
  const user = userRes.data
  if (!user) return { success: false, message: '账号异常，请重新登录' }

  // 3. 核心：从数据库动态拉取单门课程的完整详情
  if (!courseId) return { success: false, message: '缺少课程 ID' }
  const courseRes = await db.collection('courses').doc(courseId).get()
  const targetCourse = courseRes.data

  if (!targetCourse) return { success: false, message: '数据库中未找到该课程，请检查 ID' }

  // 4. VIP 商业化门禁检查
  if (targetCourse.isPro && !user.isVip) {
    return { success: false, isLocked: true, message: '【专属课程】此内容为 VIP 架构师独享，请先升级！' }
  }
  // 【修复】：防止 profile 为 undefined 时报错，增加容错回退
  if (!targetCourse.isPro && !user.isVip && (user.profile?.exportCount || 0) >= 1) {
    return { success: false, isLocked: true, message: '【体验结束】免费项目只能部署一次，请开通 VIP 无限畅玩！' }
  }

  // 5. 赋值 ID 给前端
  targetCourse.id = targetCourse._id
  return { success: true, data: targetCourse }
}