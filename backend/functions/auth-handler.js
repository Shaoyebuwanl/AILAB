import cloud from '@lafjs/cloud'

const sanitizeUser = (user = {}) => ({
  _id: user._id,
  account: user.account,
  username: user.username,
  isVip: !!user.isVip,
  createdAt: user.createdAt || Date.now(),
  vipActivatedAt: user.vipActivatedAt || null,
  profile: user.profile || { isProfileCompleted: false }
})

export default async function (ctx) {
  const db = cloud.database()
  const body = ctx.body || {}
  const { action, account, password, username, profile } = body
  const uid = ctx.headers.authorization

  if (action === 'sendCode') {
    if (!account) return { success: false, message: '账号不能为空' }
    return {
      success: true,
      message: '验证码发送成功（演示环境可直接继续下一步）'
    }
  }

  if (action === 'register') {
    if (!account || !password || !username) {
      return { success: false, message: '请填写完整注册信息' }
    }

    const existUser = await db.collection('users').where({ account }).get()
    if ((existUser.data || []).length > 0) {
      return { success: false, message: '该账号已注册，请直接登录' }
    }

    const newUser = {
      account,
      password,
      username,
      isVip: false,
      createdAt: Date.now(),
      profile: { isProfileCompleted: false }
    }

    const res = await db.collection('users').add(newUser)
    return {
      success: true,
      message: '注册成功',
      token: res.id,
      user: sanitizeUser({ ...newUser, _id: res.id })
    }
  }

  if (action === 'login') {
    if (!account || !password) {
      return { success: false, message: '账号和密码不能为空' }
    }

    const { data } = await db.collection('users').where({ account, password }).get()
    if (!data || data.length === 0) {
      return { success: false, message: '账号或密码错误，或尚未注册' }
    }

    const user = data[0]
    return {
      success: true,
      message: '登录成功',
      token: user._id,
      user: sanitizeUser(user)
    }
  }

  if (action === 'updateProfile') {
    if (!uid) return { success: false, message: '未授权' }

    const payload = {
      ...(username ? { username } : {}),
      ...(profile ? { profile: { ...profile, isProfileCompleted: true } } : {})
    }

    await db.collection('users').doc(uid).update(payload)
    const user = await db.collection('users').doc(uid).get()
    return {
      success: true,
      message: '档案更新成功',
      user: sanitizeUser(user.data || { _id: uid, ...payload })
    }
  }

  if (action === 'getProfile') {
    if (!uid) return { success: false, message: '未授权' }

    const user = await db.collection('users').doc(uid).get()
    if (!user.data) return { success: false, message: '用户不存在' }

    return {
      success: true,
      user: sanitizeUser(user.data)
    }
  }

  if (action === 'upgradeVip') {
    if (!uid) {
      return { success: false, message: '请先登录后再升级 PRO' }
    }

    const user = await db.collection('users').doc(uid).get()
    if (!user.data) return { success: false, message: '用户不存在' }

    const nextUser = {
      ...user.data,
      isVip: true,
      vipActivatedAt: Date.now()
    }

    await db.collection('users').doc(uid).update({
      isVip: true,
      vipActivatedAt: nextUser.vipActivatedAt
    })

    return {
      success: true,
      message: 'PRO 已解锁',
      user: sanitizeUser(nextUser)
    }
  }

  return { success: false, message: '未知的 action 请求' }
}
