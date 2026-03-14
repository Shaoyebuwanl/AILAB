import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const { htmlCode } = ctx.body;

  if (!htmlCode) {
    return { success: false, message: '代码不能为空' };
  }

  const db = cloud.database();

  // 将代码存入数据库（Laf 会自动创建集合）
  const res = await db.collection('deployed_apps').add({
    htmlCode,
    createdAt: Date.now()
  });

  // 拼接出供用户扫码访问的真实公网链接
  // 注意：这里的 render-app 是我们下一步要创建的函数名
  const appId = res.id;
  const url = `https://${ctx.headers.host}/render-app?id=${appId}`;

  return {
    success: true,
    url: url
  };
}