import cloud from '@lafjs/cloud'

export default async function (ctx) {
  const db = cloud.database()
  const uid = ctx.headers.authorization
  const action = ctx.query.action || ctx.body?.action
  const courseId = ctx.query.id || ctx.body?.id

  if (action === 'getList') {
    const res = await db.collection('courses').get()
    const list = (res.data || []).map((course) => ({
      id: course._id,
      platformId: course.platformId || 'ailab',
      platformType: course.platformType || 'ai-skill-platform',
      entityType: course.entityType || 'course',
      trackType: course.trackType || 'chapter-course',
      skillType: course.skillType || 'commercial-ai-skill',
      category: course.category || 'general',
      icon: course.icon || 'AL',
      title: course.title,
      subtitle: course.subtitle || '',
      description: course.description || '',
      marketValue: course.marketValue || '',
      capabilityOutcome: course.capabilityOutcome || course.learningOutcome || course.finalGoal || '',
      finalProject: course.finalProject || course.finalGoal || '',
      projectResult: course.projectResult || course.finalProject || course.finalGoal || '',
      difficulty: course.difficulty || 'beginner',
      suitableFor: course.suitableFor || [],
      learningOutcome: course.learningOutcome || course.finalGoal || '',
      resultPromise: course.resultPromise || course.learningOutcome || course.finalGoal || '',
      outcomeChecklist: course.outcomeChecklist || [],
      finalDeliverables: course.finalDeliverables || [],
      stageResults: course.stageResults || [],
      entryLabel: course.entryLabel || '进入学习',
      estimatedDuration: course.estimatedDuration || `${course.steps?.length || 0} 节`,
      chapterCount: course.chapters?.length || course.steps?.length || 0,
      nodeCount: course.nodeCount || course.mapNodes?.length || course.steps?.length || 0,
      isPro: !!course.isPro,
      freeStepCount: course.freeStepCount || 2
    }))

    return { success: true, data: list }
  }

  if (!courseId) {
    return { success: false, message: '缺少课程 ID' }
  }

  const courseRes = await db.collection('courses').doc(courseId).get()
  const targetCourse = courseRes.data

  if (!targetCourse) {
    return { success: false, message: '未找到课程数据' }
  }

  let user = null
  if (uid) {
    const userRes = await db.collection('users').doc(uid).get()
    user = userRes.data || null
  }

  if (targetCourse.isPro && !user?.isVip) {
    return {
      success: false,
      isLocked: true,
      message: '这条技能路径为付费内容，请先升级后继续学习。'
    }
  }

  let progress = {
    currentStep: 0,
    completedLessons: {}
  }

  if (uid) {
    const progressRes = await db.collection('user_progress').where({ uid, courseId }).get()
    const existing = progressRes.data?.[0]
    if (existing) {
      progress = {
        currentStep: Number(existing.step || 0),
        completedLessons: existing.completedLessons || {}
      }
    }
  }

  const normalized = {
    ...targetCourse,
    id: targetCourse._id,
    platformId: targetCourse.platformId || 'ailab',
    platformType: targetCourse.platformType || 'ai-skill-platform',
    entityType: targetCourse.entityType || 'course',
    trackType: targetCourse.trackType || 'chapter-course',
    skillType: targetCourse.skillType || 'commercial-ai-skill',
    category: targetCourse.category || 'general',
    marketValue: targetCourse.marketValue || '',
    capabilityOutcome: targetCourse.capabilityOutcome || targetCourse.learningOutcome || targetCourse.finalGoal || '',
    finalProject: targetCourse.finalProject || targetCourse.finalGoal || '',
    projectResult: targetCourse.projectResult || targetCourse.finalProject || targetCourse.finalGoal || '',
    difficulty: targetCourse.difficulty || 'beginner',
    suitableFor: targetCourse.suitableFor || [],
    learningOutcome: targetCourse.learningOutcome || targetCourse.finalGoal || '',
    resultPromise: targetCourse.resultPromise || targetCourse.learningOutcome || targetCourse.finalGoal || '',
    outcomeChecklist: targetCourse.outcomeChecklist || [],
    finalDeliverables: targetCourse.finalDeliverables || [],
    stageResults: targetCourse.stageResults || [],
    entryLabel: targetCourse.entryLabel || '进入学习',
    chapters: targetCourse.chapters || [],
    mapNodes: targetCourse.mapNodes || [],
    steps: targetCourse.steps || [],
    freeStepCount: targetCourse.freeStepCount || 2,
    access: {
      freeStepCount: targetCourse.freeStepCount || 2,
      lockedFromStep: (targetCourse.freeStepCount || 2) + 1,
      isVip: !!user?.isVip
    },
    progress
  }

  return { success: true, data: normalized }
}
