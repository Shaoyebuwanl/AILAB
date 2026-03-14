import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const id = ctx.query.id;

  if (!id) {
    return "找不到应用 ID";
  }

  const db = cloud.database();
  const record = await db.collection('deployed_apps').doc(id).get();

  if (!record.data) {
    return "应用已下线或不存在";
  }

  // 核心魔法：修改响应头，让浏览器识别为 HTML 网页而不是纯文本
  ctx.response.set('Content-Type', 'text/html; charset=utf-8');

  // 直接输出存好的 HTML 代码
  return record.data.htmlCode;
}