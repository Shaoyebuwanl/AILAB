import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const db = cloud.database()
  const { action, account, code, password, username, profile } = ctx.body

  // 1. 获取验证码 (模拟)
  if (action === 'sendCode') {
    if (!account) return { success: false, message: '账号不能为空' }
    return { success: true, message: `验证码发送成功！(演示环境请随意填写验证码)` }
  }

  // 2. 开发者注册
  if (action === 'register') {
    if (!account || !password || !username) {
      return { success: false, message: '请填写完整注册信息' }
    }
    // 检查账号是否已存在
    const existUser = await db.collection('users').where({ account }).get()
    if (existUser.data.length > 0) {
      return { success: false, message: '该账号已注册，请直接登录' }
    }

    // 写入数据库
    const newUser = {
      account,
      password, // 真实商业项目需加盐 Hash 加密，此处为教学演示
      username,
      isVip: false, // 默认非 VIP
      createdAt: Date.now(),
      profile: { isProfileCompleted: false }
    }
    const res = await db.collection('users').add(newUser)

    // 注册成功，直接下发 Token (以用户 ID 为例)
    return {
      success: true,
      message: '注册成功',
      token: res.id,
      user: newUser
    }
  }

  // 3. 开发者登录
  if (action === 'login') {
    if (!account || !password) return { success: false, message: '账号密码不能为空' }

    const { data } = await db.collection('users').where({ account, password }).get()
    if (data.length === 0) {
      return { success: false, message: '账号或密码错误，或尚未注册' }
    }

    const user = data[0]
    return {
      success: true,
      message: '登录成功',
      token: user._id,
      user: user
    }
  }

  // 4. 更新开发者档案
  if (action === 'updateProfile') {
    const uid = ctx.headers.authorization
    if (!uid) return { success: false, message: '未授权' }

    await db.collection('users').doc(uid).update({
      username: username,
      profile: { ...profile, isProfileCompleted: true }
    })
    return { success: true, message: '档案更新成功' }
  }

  return { success: false, message: '未知的 action 请求' }
}