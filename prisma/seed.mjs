import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { hashUserPassword } from "../lib/user-auth-token.ts";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

const currentUserId = "mock-current-user";

const categories = [
  { key: "finance", label: "金融", detail: "公共经济议题" },
  { key: "sports", label: "体育", detail: "赛事结果" },
  { key: "breaking", label: "突发", detail: "公共进展" },
  { key: "esports", label: "电竞", detail: "赛场动态" },
  { key: "culture", label: "文化", detail: "作品与活动" },
  { key: "technology", label: "科技", detail: "产品与研究" },
  { key: "weather", label: "天气", detail: "气象事件" }
];

const users = [
  { id: currentUserId, name: "Nova Insight", handle: "nova-insight", role: "admin", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=128&q=80", abilityRating: 96.4, forecastQualityScore: 96.4, reputationScore: 92 },
  { id: "sage-mind", name: "Sage Mind", handle: "sage-mind", role: "user", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80", abilityRating: 93.1, forecastQualityScore: 93.1, reputationScore: 89 },
  { id: "quantum-pioneer", name: "Quantum Pioneer", handle: "quantum-pioneer", avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=80", abilityRating: 90.2, forecastQualityScore: 90.2, reputationScore: 86 },
  { id: "clarity", name: "Clarity", handle: "clarity", avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=128&q=80", abilityRating: 88.7, forecastQualityScore: 88.7, reputationScore: 83 },
  { id: "athenae", name: "Athenae", handle: "athenae", avatarUrl: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=128&q=80", abilityRating: 87.5, forecastQualityScore: 87.5, reputationScore: 80 }
];

const events = [
  {
    id: "apple-foldable-2026",
    title: "苹果会在 2026 年发布折叠屏 iPhone 吗？",
    categoryKey: "technology",
    categoryLabel: "科技",
    description: "围绕供应链、产品节奏与公开发布信号，社区正在判断苹果是否会在年内正式公布折叠屏 iPhone。",
    startsAt: "2026-06-01T09:00:00.000+08:00",
    closesAt: "2026-12-31T23:59:00.000+08:00",
    expectedResolutionAt: "2027-01-10T12:00:00.000+08:00",
    resolutionRule: "若 Apple 官方发布会、Newsroom 或产品页在截止时间前正式公布一款被官方称为 iPhone 且具有折叠屏形态的产品，结果为 Yes；否则为 No。",
    resolutionSource: "Apple Newsroom、Apple 官方发布会、Apple 产品页",
    yesConfidencePoints: 2232,
    noConfidencePoints: 1368,
    participantCount: 2162,
    trend: [42, 48, 45, 52, 51, 58, 56, 62],
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=320&q=80",
    imageAlt: "一部智能手机",
    status: "active",
    reasonsYes: ["供应链消息显示相关部件正在进入更明确的准备阶段。", "产品线需要新的硬件形态带来增长信号。", "近两代系统功能已出现适配大屏体验的变化。"],
    reasonsNo: ["官方产品节奏一贯较为谨慎，量产窗口仍不充分。", "现有旗舰机型仍处于更新周期中心。", "公开信息不足以确认年内发布安排。"]
  },
  {
    id: "starship-crewed-mission",
    title: "Starship 会在年内完成一次载人试飞吗？",
    categoryKey: "technology",
    categoryLabel: "科技",
    description: "社区正在追踪测试节奏与公开计划，判断下一阶段飞行任务是否会进入载人试飞。",
    startsAt: "2026-06-03T10:00:00.000+08:00",
    closesAt: "2026-10-31T23:59:00.000+08:00",
    expectedResolutionAt: "2026-11-15T12:00:00.000+08:00",
    resolutionRule: "若 SpaceX 或 NASA 在截止时间前公开确认 Starship 已完成一次搭载人员的飞行任务，结果为 Yes；否则为 No。",
    resolutionSource: "SpaceX 官方公告、NASA 任务页面",
    yesConfidencePoints: 1248,
    noConfidencePoints: 1952,
    participantCount: 1840,
    trend: [51, 48, 44, 41, 45, 42, 37, 39],
    imageUrl: "https://images.unsplash.com/photo-1517976547714-720226b864c1?auto=format&fit=crop&w=320&q=80",
    imageAlt: "夜空中的火箭",
    status: "active",
    reasonsYes: ["近期开测频率提升，关键流程正在缩短。", "公开计划对下一阶段时间表保持积极表述。", "支持者认为任务准备接近新的节点。"],
    reasonsNo: ["安全验证仍需经过多个公开确认环节。", "测试计划可能因天气与技术复核调整。", "多数人认为年内时间窗口偏紧。"]
  },
  {
    id: "team-aurora-final",
    title: "Aurora 战队会进入世界赛四强吗？",
    categoryKey: "esports",
    categoryLabel: "电竞",
    description: "从近期版本适应、对阵表现和赛程位置出发，社区正在判断 Aurora 的淘汰赛上限。",
    startsAt: "2026-06-10T10:00:00.000+08:00",
    closesAt: "2026-09-18T18:00:00.000+08:00",
    expectedResolutionAt: "2026-10-10T12:00:00.000+08:00",
    resolutionRule: "若 Aurora 在本届世界赛淘汰赛中赢得进入四强的资格，结果为 Yes；若在此前止步，结果为 No。",
    resolutionSource: "赛事官方赛程与赛果页面",
    yesConfidencePoints: 2970,
    noConfidencePoints: 2530,
    participantCount: 3929,
    trend: [37, 40, 43, 49, 46, 55, 52, 54],
    imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=320&q=80",
    imageAlt: "电竞比赛现场",
    status: "active",
    reasonsYes: ["近期对强队的中后期决策更稳定。", "版本变化契合队伍擅长的节奏。", "签表位置使得首轮难度相对可控。"],
    reasonsNo: ["队伍在高压系列赛中的历史样本有限。", "对线期波动仍可能放大为失误。", "同半区存在多支经验丰富的队伍。"]
  },
  {
    id: "documentary-opening-week",
    title: "《星尘档案》首周观影人次会超过 300 万吗？",
    categoryKey: "culture",
    categoryLabel: "文化",
    description: "围绕排片、口碑与预售信号，社区正在判断这部纪录片的首周影响力。",
    startsAt: "2026-05-12T09:00:00.000+08:00",
    closesAt: "2026-06-20T18:00:00.000+08:00",
    expectedResolutionAt: "2026-06-27T12:00:00.000+08:00",
    resolutionRule: "以影片上映首日起连续七个自然日的公开累计观影人次为准；超过 300 万为 Yes，否则为 No。",
    resolutionSource: "发行方公告、公开票务数据平台",
    yesConfidencePoints: 1175,
    noConfidencePoints: 1325,
    participantCount: 1268,
    trend: [44, 46, 43, 45, 49, 50, 47, 47],
    imageUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=320&q=80",
    imageAlt: "电影放映机",
    status: "closed",
    reasonsYes: ["首轮点映反馈与媒体讨论度较高。", "主题覆盖了较广泛的观影人群。", "暑期档的同类内容相对较少。"],
    reasonsNo: ["纪录片的排片覆盖仍有不确定性。", "长片时长可能降低重复观影意愿。", "同期娱乐内容竞争较多。"]
  },
  {
    id: "meteorological-rainfall",
    title: "华南某重点城市 7 月累计降雨会超过历史均值吗？",
    categoryKey: "weather",
    categoryLabel: "天气",
    description: "基于季风强度、海温信号和近期降水，社区正在跟踪这一城市的月度降雨预期。",
    startsAt: "2026-06-18T09:00:00.000+08:00",
    closesAt: "2026-07-31T20:00:00.000+08:00",
    expectedResolutionAt: "2026-08-03T12:00:00.000+08:00",
    resolutionRule: "以当地气象主管部门发布的 7 月累计降雨量与近十年同期均值对比；前者更高为 Yes，否则为 No。",
    resolutionSource: "当地气象主管部门月度气候公报",
    yesConfidencePoints: 1224,
    noConfidencePoints: 576,
    participantCount: 991,
    trend: [53, 55, 58, 61, 64, 66, 67, 68],
    imageUrl: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?auto=format&fit=crop&w=320&q=80",
    imageAlt: "雨天的城市街道",
    status: "active",
    reasonsYes: ["当前季风路径与暖湿气流叠加较明显。", "前期累计降雨已高于同期水平。", "多个短期预报给出持续降水信号。"],
    reasonsNo: ["台风路径偏移可能减少有效降水。", "月度末段存在降水间歇的可能。", "长期均值本身的波动范围较大。"]
  },
  {
    id: "ai-assistant-public-demo",
    title: "某 AI 助手会在 6 月开放公开演示入口吗？",
    categoryKey: "technology",
    categoryLabel: "科技",
    description: "社区曾围绕公开路线图与产品演示页面，判断该 AI 助手是否会在 6 月开放可访问的公开演示入口。",
    startsAt: "2026-05-22T09:00:00.000+08:00",
    closesAt: "2026-06-18T20:00:00.000+08:00",
    expectedResolutionAt: "2026-06-25T12:00:00.000+08:00",
    resolutionRule: "若项目官网或官方公告在截止时间前开放无需邀请即可访问的公开演示入口，结果为 Yes；若未开放则为 No。",
    resolutionSource: "项目官网公告、公开演示页面、官方社交账号",
    yesConfidencePoints: 820,
    noConfidencePoints: 980,
    participantCount: 744,
    trend: [46, 48, 45, 47, 49, 44, 43, 46],
    imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=320&q=80",
    imageAlt: "抽象的人工智能界面",
    status: "invalid",
    invalidReason: "原始公开演示页面撤回了 6 月时间表，且官方公告未保留可核验版本，无法可靠判断截止前是否满足原始条件。",
    reasonsYes: ["早期路线图曾出现 6 月公开体验描述。", "产品页面短暂展示过演示入口占位。", "社区认为团队正在准备更大范围测试。"],
    reasonsNo: ["公开信息缺乏稳定存档。", "入口条件可能仍会限制在邀请用户。", "官方后续表述明显趋于谨慎。"]
  },
  {
    id: "world-record-attempt",
    title: "本届田径世锦赛会诞生新的男子短跑世界纪录吗？",
    categoryKey: "sports",
    categoryLabel: "体育",
    description: "围绕选手状态、赛程与气象条件，社区曾判断短跑项目会否出现新的历史时刻。",
    startsAt: "2026-03-03T09:00:00.000+08:00",
    closesAt: "2026-05-20T12:00:00.000+08:00",
    expectedResolutionAt: "2026-05-25T12:00:00.000+08:00",
    resolutionRule: "若世界田径联合会确认本届世锦赛男子短跑项目成绩刷新当前世界纪录，结果为 Yes；否则为 No。",
    resolutionSource: "世界田径联合会成绩系统与赛事公报",
    yesConfidencePoints: 667,
    noConfidencePoints: 2233,
    participantCount: 1577,
    trend: [28, 25, 27, 24, 21, 23, 22, 23],
    imageUrl: "https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=320&q=80",
    imageAlt: "田径跑道上的运动员",
    status: "resolved",
    verifiedOutcome: "no",
    outcomeSummary: "赛事全部男子短跑项目成绩已被官方确认，未刷新世界纪录，最终结果为 No。",
    resolvedAt: "2026-05-25T12:00:00.000+08:00",
    reasonsYes: ["少数用户认为近期最好成绩已非常接近纪录。", "赛道条件与赛事节奏可能创造理想窗口。", "短跑新秀在本赛季展示出快速进步。"],
    reasonsNo: ["世界纪录门槛极高，单届赛事出现的概率有限。", "大赛决赛通常更强调名次而非极限成绩。", "强风与赛程压力可能影响节奏。"]
  },
  {
    id: "public-archive-release",
    title: "国家档案馆会在年内开放这一批航天影像吗？",
    categoryKey: "breaking",
    categoryLabel: "突发",
    description: "公开规划和馆藏目录的线索，曾让社区判断这批历史影像的开放时间。",
    startsAt: "2026-01-20T09:00:00.000+08:00",
    closesAt: "2026-04-30T23:59:00.000+08:00",
    expectedResolutionAt: "2026-05-03T12:00:00.000+08:00",
    resolutionRule: "若国家档案馆在截止时间前于官方网站或公开馆藏平台确认并开放该批航天影像，结果为 Yes；否则为 No。",
    resolutionSource: "国家档案馆官方网站、公开馆藏目录",
    yesConfidencePoints: 638,
    noConfidencePoints: 812,
    participantCount: 823,
    trend: [39, 42, 43, 40, 45, 46, 43, 44],
    imageUrl: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=320&q=80",
    imageAlt: "翻开的历史档案",
    status: "resolved",
    verifiedOutcome: "yes",
    outcomeSummary: "国家档案馆已在公开馆藏页面确认并开放该批航天影像，最终结果为 Yes。",
    resolvedAt: "2026-05-03T12:00:00.000+08:00",
    reasonsYes: ["近期馆藏目录更新出现了对应主题条目。", "公开展览计划已预告相关内容。", "资料整理周期与往年开放节奏相近。"],
    reasonsNo: ["影像版权与编目工作仍可能延期。", "已公开目录未给出明确上线日期。", "部分资料可能只用于线下展览。"]
  }
];

const predictions = [
  { id: "prediction-apple", userId: currentUserId, eventId: "apple-foldable-2026", choice: "yes", confidencePoints: 76, communityProbabilityAtSubmission: 61.4, submittedAt: "2026-06-14T10:00:00.000+08:00", reason: "产品节奏与供应链信号开始靠拢。" },
  { id: "prediction-documentary", userId: currentUserId, eventId: "documentary-opening-week", choice: "no", confidencePoints: 64, communityProbabilityAtSubmission: 49.1, submittedAt: "2026-06-14T10:00:00.000+08:00", reason: "排片覆盖很难在首周快速放大。" },
  { id: "prediction-ai-demo", userId: currentUserId, eventId: "ai-assistant-public-demo", choice: "yes", confidencePoints: 61, communityProbabilityAtSubmission: 48.2, submittedAt: "2026-06-08T10:00:00.000+08:00", reason: "公开页面曾出现演示入口占位。" },
  { id: "prediction-record", userId: currentUserId, eventId: "world-record-attempt", choice: "yes", confidencePoints: 72, communityProbabilityAtSubmission: 29.4, submittedAt: "2026-04-12T10:00:00.000+08:00", reason: "赛道条件可能给顶尖选手更高上限。" },
  { id: "prediction-archive", userId: currentUserId, eventId: "public-archive-release", choice: "yes", confidencePoints: 58, communityProbabilityAtSubmission: 41.8, submittedAt: "2026-03-09T10:00:00.000+08:00", reason: "馆藏目录更新是一个提前信号。" },

  { id: "prediction-sage-record", userId: "sage-mind", eventId: "world-record-attempt", choice: "no", confidencePoints: 82, communityProbabilityAtSubmission: 24.6, submittedAt: "2026-03-18T09:20:00.000+08:00", reason: "世界纪录门槛过高，赛事目标更可能偏向名次。" },
  { id: "prediction-sage-archive", userId: "sage-mind", eventId: "public-archive-release", choice: "yes", confidencePoints: 66, communityProbabilityAtSubmission: 39.9, submittedAt: "2026-02-02T11:00:00.000+08:00", reason: "目录更新与展览预告同时出现，开放窗口更清晰。" },
  { id: "prediction-sage-documentary", userId: "sage-mind", eventId: "documentary-opening-week", choice: "yes", confidencePoints: 57, communityProbabilityAtSubmission: 47.2, submittedAt: "2026-05-30T16:00:00.000+08:00", reason: "点映口碑可能带动首周扩散。" },
  { id: "prediction-sage-weather", userId: "sage-mind", eventId: "meteorological-rainfall", choice: "yes", confidencePoints: 74, communityProbabilityAtSubmission: 64.8, submittedAt: "2026-06-22T09:30:00.000+08:00", reason: "季风路径与前期降水都支持偏多判断。" },
  { id: "prediction-sage-apple", userId: "sage-mind", eventId: "apple-foldable-2026", choice: "no", confidencePoints: 54, communityProbabilityAtSubmission: 62.2, submittedAt: "2026-06-19T13:20:00.000+08:00", reason: "量产节奏和产品命名仍不充分。" },

  { id: "prediction-quantum-record", userId: "quantum-pioneer", eventId: "world-record-attempt", choice: "no", confidencePoints: 69, communityProbabilityAtSubmission: 26.1, submittedAt: "2026-04-05T12:40:00.000+08:00", reason: "近期最好成绩接近但并未形成稳定破纪录趋势。" },
  { id: "prediction-quantum-archive", userId: "quantum-pioneer", eventId: "public-archive-release", choice: "no", confidencePoints: 63, communityProbabilityAtSubmission: 44.8, submittedAt: "2026-03-21T15:10:00.000+08:00", reason: "公开目录没有给出明确上线日期。" },
  { id: "prediction-quantum-ai", userId: "quantum-pioneer", eventId: "ai-assistant-public-demo", choice: "no", confidencePoints: 52, communityProbabilityAtSubmission: 46.9, submittedAt: "2026-06-10T20:00:00.000+08:00", reason: "开放入口条件可能仍会限制在邀请范围。" },
  { id: "prediction-quantum-team", userId: "quantum-pioneer", eventId: "team-aurora-final", choice: "yes", confidencePoints: 71, communityProbabilityAtSubmission: 51.2, submittedAt: "2026-06-18T18:20:00.000+08:00", reason: "版本变化契合队伍强项。" },
  { id: "prediction-quantum-documentary", userId: "quantum-pioneer", eventId: "documentary-opening-week", choice: "no", confidencePoints: 61, communityProbabilityAtSubmission: 49.4, submittedAt: "2026-06-10T09:00:00.000+08:00", reason: "纪录片首周放大需要更强排片支撑。" },

  { id: "prediction-clarity-record", userId: "clarity", eventId: "world-record-attempt", choice: "yes", confidencePoints: 58, communityProbabilityAtSubmission: 23.5, submittedAt: "2026-03-12T10:40:00.000+08:00", reason: "新秀赛季曲线很陡，仍有小概率窗口。" },
  { id: "prediction-clarity-archive", userId: "clarity", eventId: "public-archive-release", choice: "yes", confidencePoints: 72, communityProbabilityAtSubmission: 42.6, submittedAt: "2026-02-27T14:30:00.000+08:00", reason: "公开展览计划通常会提前带动线上开放。" },
  { id: "prediction-clarity-documentary", userId: "clarity", eventId: "documentary-opening-week", choice: "no", confidencePoints: 68, communityProbabilityAtSubmission: 50.2, submittedAt: "2026-06-05T11:15:00.000+08:00", reason: "题材热度高，但首周触达面仍受限。" },
  { id: "prediction-clarity-weather", userId: "clarity", eventId: "meteorological-rainfall", choice: "no", confidencePoints: 46, communityProbabilityAtSubmission: 66.1, submittedAt: "2026-06-26T08:30:00.000+08:00", reason: "台风路径偏移可能改变月末累计。" },
  { id: "prediction-clarity-starship", userId: "clarity", eventId: "starship-crewed-mission", choice: "no", confidencePoints: 79, communityProbabilityAtSubmission: 39.4, submittedAt: "2026-06-12T21:00:00.000+08:00", reason: "安全验证链条还没有足够公开确认。" },

  { id: "prediction-athenae-record", userId: "athenae", eventId: "world-record-attempt", choice: "no", confidencePoints: 77, communityProbabilityAtSubmission: 22.8, submittedAt: "2026-05-02T18:00:00.000+08:00", reason: "临近决赛仍缺少破纪录节奏信号。" },
  { id: "prediction-athenae-archive", userId: "athenae", eventId: "public-archive-release", choice: "yes", confidencePoints: 55, communityProbabilityAtSubmission: 45.1, submittedAt: "2026-04-12T09:30:00.000+08:00", reason: "馆藏目录更新已经接近开放条件。" },
  { id: "prediction-athenae-ai", userId: "athenae", eventId: "ai-assistant-public-demo", choice: "yes", confidencePoints: 60, communityProbabilityAtSubmission: 47.5, submittedAt: "2026-06-02T10:15:00.000+08:00", reason: "公开页面的占位变化值得重视。" },
  { id: "prediction-athenae-team", userId: "athenae", eventId: "team-aurora-final", choice: "no", confidencePoints: 62, communityProbabilityAtSubmission: 53.8, submittedAt: "2026-07-01T12:00:00.000+08:00", reason: "系列赛经验可能成为短板。" },
  { id: "prediction-athenae-apple", userId: "athenae", eventId: "apple-foldable-2026", choice: "yes", confidencePoints: 69, communityProbabilityAtSubmission: 59.7, submittedAt: "2026-06-11T10:30:00.000+08:00", reason: "供应链信号已经比去年更集中。" }
];

function getCommunityProbability(event) {
  const total = event.yesConfidencePoints + event.noConfidencePoints;
  return total === 0 ? 0 : (event.yesConfidencePoints / total) * 100;
}

async function main() {
  await prisma.userSession.deleteMany();
  await prisma.userCredential.deleteMany();
  await prisma.confidencePointRecord.deleteMany();
  await prisma.eventProbabilitySnapshot.deleteMany();
  await prisma.prediction.deleteMany();
  await prisma.futureEvent.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  for (const category of categories) {
    await prisma.category.create({ data: category });
  }

  for (const user of users) {
    await prisma.user.create({ data: user });
  }

  const localCredentials = [
    { userId: currentUserId, password: process.env.PROBLY_SEED_ADMIN_PASSWORD },
    { userId: "sage-mind", password: process.env.PROBLY_SEED_MEMBER_PASSWORD }
  ];
  for (const credential of localCredentials) {
    if (credential.password) {
      await prisma.userCredential.create({
        data: {
          userId: credential.userId,
          passwordHash: await hashUserPassword(credential.password)
        }
      });
    }
  }

  for (const event of events) {
    const yesProbability = getCommunityProbability(event);
    await prisma.futureEvent.create({
      data: {
        id: event.id,
        title: event.title,
        description: event.description,
        categoryKey: event.categoryKey,
        categoryLabel: event.categoryLabel,
        status: event.status,
        startsAt: new Date(event.startsAt),
        closesAt: new Date(event.closesAt),
        expectedResolutionAt: new Date(event.expectedResolutionAt),
        resolutionRule: event.resolutionRule,
        resolutionSource: event.resolutionSource,
        verifiedOutcome: event.verifiedOutcome,
        outcomeSummary: event.outcomeSummary,
        invalidReason: event.invalidReason,
        resolvedAt: event.resolvedAt ? new Date(event.resolvedAt) : undefined,
        yesConfidencePoints: event.yesConfidencePoints,
        noConfidencePoints: event.noConfidencePoints,
        participantCount: event.participantCount,
        trendJson: JSON.stringify(event.trend),
        imageUrl: event.imageUrl,
        imageAlt: event.imageAlt,
        reasonsYesJson: JSON.stringify(event.reasonsYes),
        reasonsNoJson: JSON.stringify(event.reasonsNo),
        createdByUserId: currentUserId,
        probabilitySnapshots: {
          create: {
            yesProbability,
            noProbability: 100 - yesProbability,
            yesConfidencePoints: event.yesConfidencePoints,
            noConfidencePoints: event.noConfidencePoints,
            participantCount: event.participantCount
          }
        }
      }
    });
  }

  for (const prediction of predictions) {
    const event = events.find((item) => item.id === prediction.eventId);
    const isCorrect = event?.verifiedOutcome ? event.verifiedOutcome === prediction.choice : null;
    await prisma.prediction.create({
      data: {
        id: prediction.id,
        userId: prediction.userId,
        eventId: prediction.eventId,
        choice: prediction.choice,
        confidencePoints: prediction.confidencePoints,
        reason: prediction.reason,
        communityProbabilityAtSubmission: prediction.communityProbabilityAtSubmission,
        submittedAt: new Date(prediction.submittedAt),
        isCorrect: event?.status === "invalid" ? null : isCorrect,
        confidenceRecords: {
          create: {
            userId: prediction.userId,
            eventId: prediction.eventId,
            amount: -prediction.confidencePoints,
            reason: "prediction_submission",
            createdAt: new Date(prediction.submittedAt)
          }
        }
      }
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
