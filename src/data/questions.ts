import type { Question } from '@/types'

/** 24 道情境题，每题 4 个选项，每个选项绑定 1 个主人物 + 2 个次要人物 */
export const QUESTIONS: Question[] = [
  {
    text: "周末突然多出一整天完全自由的时间，你会——",
    tag: "性情",
    options: [
      { text: "约上三五好友登高小聚，兴之所至", effects: [{ persona: 'libai', weight: 3 }, { persona: 'zhuangzi', weight: 1 }, { persona: 'xieDaoYun', weight: 1 }] },
      { text: "泡一壶茶，把日子安排得清清爽爽", effects: [{ persona: 'taoyuan', weight: 3 }, { persona: 'laozi', weight: 1 }, { persona: 'wangxizhi', weight: 1 }] },
      { text: "列出清单，把惦记很久的事推进掉", effects: [{ persona: 'zhuge', weight: 3 }, { persona: 'direnjie', weight: 1 }, { persona: 'simaguang', weight: 1 }] },
      { text: "找机会把一件想做的大事正式启动", effects: [{ persona: 'caocao', weight: 3 }, { persona: 'wuzetian', weight: 1 }, { persona: 'yingzheng', weight: 1 }] },
    ],
  },
  {
    text: "面对一个很难、回报也很大的机会，你首先想到——",
    tag: "取舍",
    options: [
      { text: "先掂量它对身边人的意义，再决定要不要投入", effects: [{ persona: 'caiWenji', weight: 3 }, { persona: 'liqingzhao', weight: 1 }, { persona: 'xieDaoYun', weight: 1 }] },
      { text: "把最坏情况算清楚，再决定下不下场", effects: [{ persona: 'simaguang', weight: 3 }, { persona: 'banZhao', weight: 1 }, { persona: 'simaqian', weight: 1 }] },
      { text: "想清楚再动手，动手就要做到极致", effects: [{ persona: 'wangxizhi', weight: 3 }, { persona: 'simaqian', weight: 1 }, { persona: 'banZhao', weight: 1 }] },
      { text: "不试试怎么知道，先上场再说", effects: [{ persona: 'mulan', weight: 3 }, { persona: 'qinLiangyu', weight: 1 }, { persona: 'guanyu', weight: 1 }] },
    ],
  },
  {
    text: "面对一个明显不公平的天花板，你会——",
    tag: "破局",
    options: [
      { text: "自己另立规则，把天花板掀掉", effects: [{ persona: 'liuRushi', weight: 3 }, { persona: 'xieDaoYun', weight: 1 }, { persona: 'quyuan', weight: 1 }] },
      { text: "正面硬碰，宁折不弯", effects: [{ persona: 'xiangyu', weight: 3 }, { persona: 'guanyu', weight: 1 }, { persona: 'wentianxiang', weight: 1 }] },
      { text: "先把版图与制度想透，再一统局面", effects: [{ persona: 'yingzheng', weight: 3 }, { persona: 'caocao', weight: 1 }, { persona: 'wuzetian', weight: 1 }] },
      { text: "团结能团结的人，先赢下关键一局", effects: [{ persona: 'wangZhaojun', weight: 3 }, { persona: 'wenChengGongZhu', weight: 1 }, { persona: 'yuefei', weight: 1 }] },
    ],
  },
  {
    text: "如果让你带一支队伍打一场硬仗，你会——",
    tag: "统帅",
    options: [
      { text: "先算兵力与地形，用最小代价取胜", effects: [{ persona: 'sunwu', weight: 3 }, { persona: 'simayi', weight: 1 }, { persona: 'hanxin', weight: 1 }] },
      { text: "亲自披甲上阵，用气势把队伍稳住", effects: [{ persona: 'fuHao', weight: 3 }, { persona: 'wanganshi', weight: 1 }, { persona: 'zhangqian', weight: 1 }] },
      { text: "先统一信念，再让所有人坚持到底", effects: [{ persona: 'xuanzang', weight: 3 }, { persona: 'zhangqian', weight: 1 }, { persona: 'wangZhaojun', weight: 1 }] },
      { text: "把纪律和底线立住，让所有人像一个人", effects: [{ persona: 'yuefei', weight: 3 }, { persona: 'qinLiangyu', weight: 1 }, { persona: 'qijiguang', weight: 1 }] },
    ],
  },
  {
    text: "朋友聚会时，你更常扮演的角色是——",
    tag: "相处",
    options: [
      { text: "抛出新点子，把气氛一下点燃", effects: [{ persona: 'libai', weight: 3 }, { persona: 'zhuangzi', weight: 1 }, { persona: 'liqingzhao', weight: 1 }] },
      { text: "认真听，偶尔一句点到要害", effects: [{ persona: 'xieDaoYun', weight: 3 }, { persona: 'liqingzhao', weight: 1 }, { persona: 'liuRushi', weight: 1 }] },
      { text: "张罗安排，让每个人都舒服", effects: [{ persona: 'sushi', weight: 3 }, { persona: 'ouyangxiu', weight: 1 }, { persona: 'caiWenji', weight: 1 }] },
      { text: "只和真正投缘的人深聊，不勉强热闹", effects: [{ persona: 'taoyuan', weight: 3 }, { persona: 'laozi', weight: 1 }, { persona: 'wangxizhi', weight: 1 }] },
    ],
  },
  {
    text: "一件重要的事搞砸了，你的第一反应是——",
    tag: "逆境",
    options: [
      { text: "先笑一笑，天塌不下来", effects: [{ persona: 'ouyangxiu', weight: 3 }, { persona: 'kongzi', weight: 1 }, { persona: 'sushi', weight: 1 }] },
      { text: "复盘每个环节，找到真正的根因", effects: [{ persona: 'direnjie', weight: 3 }, { persona: 'baozheng', weight: 1 }, { persona: 'xianFuRen', weight: 1 }] },
      { text: "先沉默扛住，用后续结果弥补", effects: [{ persona: 'hanxin', weight: 3 }, { persona: 'sunwu', weight: 1 }, { persona: 'simayi', weight: 1 }] },
      { text: "退一步，先把遗漏的细节一点点补上", effects: [{ persona: 'banZhao', weight: 3 }, { persona: 'simaguang', weight: 1 }, { persona: 'simaqian', weight: 1 }] },
    ],
  },
  {
    text: "被别人误会时，你通常——",
    tag: "冲突",
    options: [
      { text: "不急着解释，用后续结果改写印象", effects: [{ persona: 'simayi', weight: 3 }, { persona: 'sunwu', weight: 1 }, { persona: 'wanganshi', weight: 1 }] },
      { text: "当面讲清楚，快刀斩乱麻", effects: [{ persona: 'weizheng', weight: 3 }, { persona: 'quyuan', weight: 1 }, { persona: 'liuRushi', weight: 1 }] },
      { text: "先忍下来，等一个真正重要的时机", effects: [{ persona: 'hanxin', weight: 3 }, { persona: 'sunwu', weight: 1 }, { persona: 'wanganshi', weight: 1 }] },
      { text: "先听清各方的难处，再把关系慢慢稳住", effects: [{ persona: 'xianFuRen', weight: 3 }, { persona: 'fanzhongyan', weight: 1 }, { persona: 'wenChengGongZhu', weight: 1 }] },
    ],
  },
  {
    text: "面对一条你觉得不合理的规则，你会——",
    tag: "立场",
    options: [
      { text: "先找出它最脆弱的一环，再精准突破", effects: [{ persona: 'hanxin', weight: 3 }, { persona: 'sunwu', weight: 1 }, { persona: 'simayi', weight: 1 }] },
      { text: "直接绕开它，去外面走一条新路", effects: [{ persona: 'laozi', weight: 3 }, { persona: 'taoyuan', weight: 1 }, { persona: 'simaqian', weight: 1 }] },
      { text: "不正面冲突，坚持按自己的信念做", effects: [{ persona: 'quyuan', weight: 3 }, { persona: 'caiWenji', weight: 1 }, { persona: 'weizheng', weight: 1 }] },
      { text: "先守住底线，再带着大家慢慢改", effects: [{ persona: 'yuefei', weight: 3 }, { persona: 'qinLiangyu', weight: 1 }, { persona: 'qijiguang', weight: 1 }] },
    ],
  },
  {
    text: "读到下面这些话，哪一句最让你心头一热？（不论出处，只凭共鸣）",
    tag: "信念",
    options: [
      { text: "路漫漫其修远兮，吾将上下而求索", effects: [{ persona: 'kongzi', weight: 3 }, { persona: 'ouyangxiu', weight: 1 }, { persona: 'xianFuRen', weight: 1 }] },
      { text: "先天下之忧而忧，后天下之乐而乐", effects: [{ persona: 'fanzhongyan', weight: 3 }, { persona: 'xianFuRen', weight: 1 }, { persona: 'wangZhaojun', weight: 1 }] },
      { text: "知是行的主意，行是知的功夫", effects: [{ persona: 'wangyangming', weight: 3 }, { persona: 'wentianxiang', weight: 1 }, { persona: 'zhenghe', weight: 1 }] },
      { text: "和同为一家，把远方走成家", effects: [{ persona: 'dufu', weight: 3 }, { persona: 'ouyangxiu', weight: 1 }, { persona: 'caiWenji', weight: 1 }] },
    ],
  },
  {
    text: "你的书房或收藏夹里，最可能堆满——",
    tag: "日常",
    options: [
      { text: "诗词与画册", effects: [{ persona: 'liqingzhao', weight: 3 }, { persona: 'xieDaoYun', weight: 1 }, { persona: 'caiWenji', weight: 1 }] },
      { text: "史书与人物传记", effects: [{ persona: 'simaqian', weight: 3 }, { persona: 'banZhao', weight: 1 }, { persona: 'simaguang', weight: 1 }] },
      { text: "工具书、笔记与地图", effects: [{ persona: 'zhangqian', weight: 3 }, { persona: 'zhenghe', weight: 1 }, { persona: 'xuanzang', weight: 1 }] },
      { text: "游记、装备清单与路线攻略", effects: [{ persona: 'xuXiaKe', weight: 3 }, { persona: 'xuanzang', weight: 1 }, { persona: 'fuHao', weight: 1 }] },
    ],
  },
  {
    text: "一段关系里，你最看重的是——",
    tag: "情感",
    options: [
      { text: "彼此势均力敌，能一起往上走", effects: [{ persona: 'zhouyu', weight: 3 }, { persona: 'liubang', weight: 1 }, { persona: 'lishimin', weight: 1 }] },
      { text: "坦荡赤诚，有话当面说", effects: [{ persona: 'guanyu', weight: 3 }, { persona: 'qinLiangyu', weight: 1 }, { persona: 'yuefei', weight: 1 }] },
      { text: "我能决定方向，你能守住根本", effects: [{ persona: 'yingzheng', weight: 3 }, { persona: 'caocao', weight: 1 }, { persona: 'wuzetian', weight: 1 }] },
      { text: "把陌生走到熟悉，把两家连成一家", effects: [{ persona: 'wenChengGongZhu', weight: 3 }, { persona: 'wangZhaojun', weight: 1 }, { persona: 'xianFuRen', weight: 1 }] },
    ],
  },
  {
    text: "如果要给后人留一句话，你会写——",
    tag: "终章",
    options: [
      { text: "我来过，我热烈地活过。", effects: [{ persona: 'libai', weight: 3 }, { persona: 'zhuangzi', weight: 1 }, { persona: 'xieDaoYun', weight: 1 }] },
      { text: "路是走出来的，不是等出来的。", effects: [{ persona: 'zhenghe', weight: 3 }, { persona: 'zhangqian', weight: 1 }, { persona: 'wentianxiang', weight: 1 }] },
      { text: "我走完了自己认定的那条路。", effects: [{ persona: 'xuanzang', weight: 3 }, { persona: 'zhangqian', weight: 1 }, { persona: 'wangZhaojun', weight: 1 }] },
      { text: "责任在，我就在。", effects: [{ persona: 'baozheng', weight: 3 }, { persona: 'direnjie', weight: 1 }, { persona: 'qijiguang', weight: 1 }] },
    ],
  },
  {
    text: "面对一个明显比你更强的对手，你会——",
    tag: "挑战",
    options: [
      { text: "换个赛道，用创意绕过去", effects: [{ persona: 'zhuangzi', weight: 3 }, { persona: 'libai', weight: 1 }, { persona: 'xieDaoYun', weight: 1 }] },
      { text: "先低头结盟，把最强对手慢慢孤立", effects: [{ persona: 'liubang', weight: 3 }, { persona: 'zhouyu', weight: 1 }, { persona: 'fanzhongyan', weight: 1 }] },
      { text: "把差距拆成清单，一项项补齐", effects: [{ persona: 'zhuge', weight: 3 }, { persona: 'direnjie', weight: 1 }, { persona: 'simaguang', weight: 1 }] },
      { text: "正面迎上去，输赢另说", effects: [{ persona: 'xiangyu', weight: 3 }, { persona: 'guanyu', weight: 1 }, { persona: 'wentianxiang', weight: 1 }] },
    ],
  },
  {
    text: "突然得到一大笔可自由支配的资源，你会——",
    tag: "资源",
    options: [
      { text: "先做一件真正喜欢的事", effects: [{ persona: 'taoyuan', weight: 3 }, { persona: 'laozi', weight: 1 }, { persona: 'wangxizhi', weight: 1 }] },
      { text: "先建一套长期能用的系统", effects: [{ persona: 'simaguang', weight: 3 }, { persona: 'banZhao', weight: 1 }, { persona: 'simaqian', weight: 1 }] },
      { text: "把资源投到最值得打磨的作品上", effects: [{ persona: 'wanganshi', weight: 3 }, { persona: 'fuHao', weight: 1 }, { persona: 'wuzetian', weight: 1 }] },
      { text: "立刻开来一场硬仗的启动会", effects: [{ persona: 'caocao', weight: 3 }, { persona: 'wuzetian', weight: 1 }, { persona: 'yingzheng', weight: 1 }] },
    ],
  },
  {
    text: "一段漫长、看不到反馈的等待期，你会——",
    tag: "耐心",
    options: [
      { text: "一边等待，一边悄悄准备翻盘", effects: [{ persona: 'wuzetian', weight: 3 }, { persona: 'caocao', weight: 1 }, { persona: 'wanganshi', weight: 1 }] },
      { text: "宁可痛痛快快输，也不熬着", effects: [{ persona: 'xiangyu', weight: 3 }, { persona: 'guanyu', weight: 1 }, { persona: 'wentianxiang', weight: 1 }] },
      { text: "把秩序先立起来，等风来", effects: [{ persona: 'yingzheng', weight: 3 }, { persona: 'caocao', weight: 1 }, { persona: 'sunwu', weight: 1 }] },
      { text: "把合适的人聚到合适的位置，一起熬过去", effects: [{ persona: 'lishimin', weight: 3 }, { persona: 'zhenghe', weight: 1 }, { persona: 'wanganshi', weight: 1 }] },
    ],
  },
  {
    text: "你最希望别人怎样记住你？",
    tag: "终局",
    options: [
      { text: "一个能算无遗策的人", effects: [{ persona: 'sunwu', weight: 3 }, { persona: 'simayi', weight: 1 }, { persona: 'hanxin', weight: 1 }] },
      { text: "一个把一件事做到极致的人", effects: [{ persona: 'qijiguang', weight: 3 }, { persona: 'yuefei', weight: 1 }, { persona: 'guanyu', weight: 1 }] },
      { text: "一个为信念走到底的人", effects: [{ persona: 'wentianxiang', weight: 3 }, { persona: 'yuefei', weight: 1 }, { persona: 'wangyangming', weight: 1 }] },
      { text: "一个把责任扛到底的人", effects: [{ persona: 'qinLiangyu', weight: 3 }, { persona: 'yuefei', weight: 1 }, { persona: 'mulan', weight: 1 }] },
    ],
  },
  {
    text: "深夜独处、没人打扰的时候，脑子里最常盘旋的是——",
    tag: "独处",
    options: [
      { text: "把心里那些没说出口的起伏，慢慢写成字句", effects: [{ persona: 'liqingzhao', weight: 3 }, { persona: 'xieDaoYun', weight: 1 }, { persona: 'caiWenji', weight: 1 }] },
      { text: "让念头自由飘到很远的地方，不太管它落不落地", effects: [{ persona: 'zhuangzi', weight: 3 }, { persona: 'libai', weight: 1 }, { persona: 'xieDaoYun', weight: 1 }] },
      { text: "把一件长线的事，安安静静再往前推一点", effects: [{ persona: 'banZhao', weight: 3 }, { persona: 'simaqian', weight: 1 }, { persona: 'direnjie', weight: 1 }] },
      { text: "顺手把明天的步骤列清楚，心里才踏实", effects: [{ persona: 'simaguang', weight: 3 }, { persona: 'simaqian', weight: 1 }, { persona: 'direnjie', weight: 1 }] },
    ],
  },
  {
    text: "团队里来了一个明显更出色的新人，你会——",
    tag: "后浪",
    options: [
      { text: "真心替他高兴，顺手把机会让出去一点", effects: [{ persona: 'ouyangxiu', weight: 3 }, { persona: 'kongzi', weight: 1 }, { persona: 'sushi', weight: 1 }] },
      { text: "先想清楚他最适合哪个位置，再把人放进去", effects: [{ persona: 'lishimin', weight: 3 }, { persona: 'zhenghe', weight: 1 }, { persona: 'wanganshi', weight: 1 }] },
      { text: "不动声色，先沉住气把局面看明白", effects: [{ persona: 'simayi', weight: 3 }, { persona: 'sunwu', weight: 1 }, { persona: 'hanxin', weight: 1 }] },
      { text: "把标准再抬高一档，带所有人重新练一轮", effects: [{ persona: 'qijiguang', weight: 3 }, { persona: 'yuefei', weight: 1 }, { persona: 'qinLiangyu', weight: 1 }] },
    ],
  },
  {
    text: "计划被临时打乱，你的第一反应是——",
    tag: "变数",
    options: [
      { text: "一句话点出重点，把讨论重新拎回主线", effects: [{ persona: 'xieDaoYun', weight: 3 }, { persona: 'liqingzhao', weight: 1 }, { persona: 'liuRushi', weight: 1 }] },
      { text: "先不硬顶，顺着变化找一条更省力的走法", effects: [{ persona: 'laozi', weight: 3 }, { persona: 'taoyuan', weight: 1 }, { persona: 'simaqian', weight: 1 }] },
      { text: "把变数算进计划，重新排好每一环", effects: [{ persona: 'sunwu', weight: 3 }, { persona: 'simayi', weight: 1 }, { persona: 'hanxin', weight: 1 }] },
      { text: "自己先站到最前面，把人心稳住", effects: [{ persona: 'fuHao', weight: 3 }, { persona: 'wanganshi', weight: 1 }, { persona: 'zhangqian', weight: 1 }] },
    ],
  },
  {
    text: "一件要很久才看得到回报的事，你靠什么撑住？",
    tag: "长跑",
    options: [
      { text: "心里认准了方向，就不必天天追问值不值", effects: [{ persona: 'xuanzang', weight: 3 }, { persona: 'zhangqian', weight: 1 }, { persona: 'wangZhaojun', weight: 1 }] },
      { text: "按自己认的那套原则，一步步把日子安顿好", effects: [{ persona: 'kongzi', weight: 3 }, { persona: 'ouyangxiu', weight: 1 }, { persona: 'dufu', weight: 1 }] },
      { text: "想清楚了就去做，做本身就是答案", effects: [{ persona: 'wangyangming', weight: 3 }, { persona: 'wentianxiang', weight: 1 }, { persona: 'zhenghe', weight: 1 }] },
      { text: "把它当成一段要慢慢走完的远路，一路把人连起来", effects: [{ persona: 'wenChengGongZhu', weight: 3 }, { persona: 'wangZhaojun', weight: 1 }, { persona: 'xianFuRen', weight: 1 }] },
    ],
  },
  {
    text: "别人来求助，而你自己也正忙，你会——",
    tag: "边界",
    options: [
      { text: "不忍心拒绝，先把别人的难处接过来", effects: [{ persona: 'dufu', weight: 3 }, { persona: 'kongzi', weight: 1 }, { persona: 'ouyangxiu', weight: 1 }] },
      { text: "先弄清楚对方到底卡在哪，再决定帮多少", effects: [{ persona: 'direnjie', weight: 3 }, { persona: 'baozheng', weight: 1 }, { persona: 'xianFuRen', weight: 1 }] },
      { text: "直说现在顾不上，不把话绕软", effects: [{ persona: 'weizheng', weight: 3 }, { persona: 'quyuan', weight: 1 }, { persona: 'liuRushi', weight: 1 }] },
      { text: "可以接，但先把分工和期限讲明白", effects: [{ persona: 'qinLiangyu', weight: 3 }, { persona: 'yuefei', weight: 1 }, { persona: 'qijiguang', weight: 1 }] },
    ],
  },
  {
    text: "如果可以由你定做事的节奏，你更想要——",
    tag: "节奏",
    options: [
      { text: "说走就走，答案要在路上自己找", effects: [{ persona: 'xuXiaKe', weight: 3 }, { persona: 'zhangqian', weight: 1 }, { persona: 'xuanzang', weight: 1 }] },
      { text: "不赶进度，把每一处细节磨到顺眼", effects: [{ persona: 'wangxizhi', weight: 3 }, { persona: 'simaqian', weight: 1 }, { persona: 'banZhao', weight: 1 }] },
      { text: "先把整套机制搭起来，再稳稳推进", effects: [{ persona: 'wanganshi', weight: 3 }, { persona: 'fuHao', weight: 1 }, { persona: 'sunwu', weight: 1 }] },
      { text: "该等就沉住气，时机一到立刻改写节奏", effects: [{ persona: 'wuzetian', weight: 3 }, { persona: 'caocao', weight: 1 }, { persona: 'yingzheng', weight: 1 }] },
    ],
  },
  {
    text: "一个所有人都说好的决定，你隐约觉得不对，会——",
    tag: "异议",
    options: [
      { text: "宁可清醒地站远一点，也不跟着附和", effects: [{ persona: 'quyuan', weight: 3 }, { persona: 'caiWenji', weight: 1 }, { persona: 'weizheng', weight: 1 }] },
      { text: "不看谁说的，只看道理站不站得住", effects: [{ persona: 'baozheng', weight: 3 }, { persona: 'direnjie', weight: 1 }, { persona: 'qijiguang', weight: 1 }] },
      { text: "不争辩，用自己的选择把答案摆出来", effects: [{ persona: 'liuRushi', weight: 3 }, { persona: 'xieDaoYun', weight: 1 }, { persona: 'weizheng', weight: 1 }] },
      { text: "先听清各方顾虑，再给一个能长久稳住的方案", effects: [{ persona: 'xianFuRen', weight: 3 }, { persona: 'fanzhongyan', weight: 1 }, { persona: 'wenChengGongZhu', weight: 1 }] },
    ],
  },
  {
    text: "回望一段走过的路，最让你在意的其实是——",
    tag: "回望",
    options: [
      { text: "有没有按自己认定的方式，痛快地活过", effects: [{ persona: 'mulan', weight: 3 }, { persona: 'qinLiangyu', weight: 1 }, { persona: 'guanyu', weight: 1 }] },
      { text: "有没有守住那一点不能打折的东西", effects: [{ persona: 'wentianxiang', weight: 3 }, { persona: 'yuefei', weight: 1 }, { persona: 'wangyangming', weight: 1 }] },
      { text: "有没有把这一路的曲折，好好地留下来", effects: [{ persona: 'caiWenji', weight: 3 }, { persona: 'liqingzhao', weight: 1 }, { persona: 'xieDaoYun', weight: 1 }] },
      { text: "有没有把远方和身边，慢慢连成一处", effects: [{ persona: 'wangZhaojun', weight: 3 }, { persona: 'wenChengGongZhu', weight: 1 }, { persona: 'yuefei', weight: 1 }] },
    ],
  },
]
