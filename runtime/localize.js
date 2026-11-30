(function () {
  "use strict";
  var locale = window.__GO2FGYM_CN__ || {};
  var ui = locale.ui || {};
  var terms = locale.terms || {};
  var exercises = locale.exercises || {};
  var uiLower = Object.create(null);
  var termLower = Object.create(null);
  var exerciseByName = Object.create(null);
  var exerciseByChineseName = Object.create(null);
  Object.keys(ui).forEach(function (key) { uiLower[key.toLowerCase()] = ui[key]; });
  Object.keys(terms).forEach(function (key) { termLower[key.toLowerCase()] = terms[key]; });
  Object.keys(exercises).forEach(function (id) {
    var item = exercises[id];
    if (item && item.sourceName) exerciseByName[item.sourceName.toLowerCase()] = item;
    if (item && item.name) exerciseByChineseName[item.name.toLowerCase()] = item;
  });

  function dynamicText(value) {
    var m;
    if ((m = value.match(/^(\d+) exercises for (.+?) stored on this phone(?:, updated (.+?))?\. Photos and instructions from free-exercise-db \(public domain\)\.$/i))) {
      var equipment = m[2].split(/\s*,\s*|\s+and\s+/i).map(function (name) {
        return termLower[name.trim().toLowerCase()] || name.trim();
      }).join("、");
      return "本机已保存 " + m[1] + " 个动作（" + equipment + "）" + (m[3] ? "，更新于 " + m[3] : "") + "。图片与教学说明来自 free-exercise-db（公共领域）。";
    }
    if ((m = value.match(/^(\d+)\s+exercises?$/i))) return m[1] + " 个动作";
    if ((m = value.match(/^(\d+)\s+selected:?$/i))) return "已选择 " + m[1] + " 个";
    if ((m = value.match(/^Show\s+(\d+)\s+exercises?$/i))) return "查看 " + m[1] + " 个动作";
    if ((m = value.match(/^Pick\s+(\d+)\s+exercises?$/i))) return "选择 " + m[1] + " 个动作";
    if ((m = value.match(/^Workout\s+\((\d+)\)$/i))) return "训练（" + m[1] + "）";
    if ((m = value.match(/^(\d+)\s+sets?$/i))) return m[1] + " 组";
    if ((m = value.match(/^(\d+)\s+workouts?$/i))) return m[1] + " 次训练";
    if ((m = value.match(/^Remove set\s+(\d+)$/i))) return "移除第 " + m[1] + " 组";
    if ((m = value.match(/^Complete\s+(\d+)$/i))) return "完成第 " + m[1] + " 组";
    if ((m = value.match(/^Set\s+(\d+) reps$/i))) return "设置第 " + m[1] + " 组次数";
    if ((m = value.match(/^Set\s+(\d+) weight in (.+)$/i))) return "设置第 " + m[1] + " 组重量（" + m[2] + "）";
    if ((m = value.match(/^Weight in (.+)$/i))) return "重量（" + m[1] + "）";
    if ((m = value.match(/^Rest\s+(\d+) seconds longer$/i))) return "休息再延长 " + m[1] + " 秒";
    if ((m = value.match(/^Last time, (.+): (.+)$/i))) return "上次训练（" + m[1] + "）：" + m[2];
    if ((m = value.match(/^Go2FGym v(.+)$/i))) return "Go2FGym 版本 " + m[1];
    if ((m = value.match(/^New version (.+)$/i))) return "发现新版本 " + m[1];
    if ((m = value.match(/^Preview: (.+)$/i))) return "预览：" + m[1];
    if ((m = value.match(/^Preview (.+)$/i))) return "预览：" + m[1];
    if ((m = value.match(/^Add a set to (.+)$/i))) return "为「" + m[1] + "」添加一组";
    if ((m = value.match(/^Complete exercise$/i))) return "完成动作";
    if ((m = value.match(/^Do (.+) next$/i))) return "下一步：" + m[1];
    if ((m = value.match(/^(\d+) days ago$/i))) return m[1] + " 天前";
    if ((m = value.match(/^(\d+) this week$/i))) return "本周 " + m[1] + " 次训练";
    if ((m = value.match(/^This week, Monday to Sunday$/i))) return "本周（周一至周日）";
    if ((m = value.match(/^This week: (\d+) workouts?, (\d+) sets?(?:, (.+) lifted)?\.$/i))) return "本周：" + m[1] + " 次训练，" + m[2] + " 组" + (m[3] ? "，累计举起 " + m[3] : "") + "。";
    if ((m = value.match(/^Set (\d+) of (\d+)(.*)$/i))) return "第 " + m[1] + " 组 / 共 " + m[2] + " 组" + m[3];
    if ((m = value.match(/^Writing a (.+) title and description…$/i))) return "正在撰写" + m[1] + "风格的标题和描述…";
    if ((m = value.match(/^Build next workout: (.+), based on (.+)$/i))) return "根据 " + m[2] + " 生成下一次训练：" + m[1];
    if ((m = value.match(/^You have Go2FGym (.+)\. New versions come through the App Store \(or TestFlight\)\.$/i))) return "当前使用 Go2FGym " + m[1] + "。新版本通过 App Store（或 TestFlight）提供。";
    if ((m = value.match(/^You have (.+)\. Here’s what you get:$/i))) return "当前版本：" + m[1] + "。本次更新包括：";
    if ((m = value.match(/^Blueprint (.+) · since (.+) (.+)$/i))) return "蓝图 " + m[1] + " · 自 " + m[2] + " " + m[3];
    if ((m = value.match(/^About (.+) min, (.+), (.+)\.$/i))) return "约 " + m[1] + " 分钟，" + m[2] + "，" + m[3] + "。";
    if ((m = value.match(/^Counting since (.+)$/i))) return "统计起始日期：" + m[1];
    return value;
  }

  var exerciseNameRules = [
    ["Romanian Deadlift", "罗马尼亚硬拉", true], ["Triceps Pushdown", "肱三头肌绳索下压", true],
    ["Rear Delt Fly", "反向飞鸟", true], ["Reverse Fly", "反向飞鸟", true],
    ["Lateral Raise", "侧平举", true], ["Front Raise", "前平举", true], ["Calf Raise", "提踵", true],
    ["Leg Extension", "腿屈伸", true], ["Leg Curl", "腿弯举", true], ["Leg Press", "腿举", true],
    ["Shoulder Press", "肩推", true], ["Chest Press", "胸推", true], ["Bench Press", "卧推", true],
    ["Cable Crossover", "绳索夹胸", true], ["Chest Fly", "胸部飞鸟", true],
    ["Hip Thrust", "臀推", true], ["Glute Bridge", "臀桥", true],
    ["Russian Twist", "俄罗斯转体", true], ["Mountain Climber", "登山跑", true],
    ["Jumping Jack", "开合跳", true], ["Box Jump", "箱跳", true], ["Good Morning", "早安式体前屈", true],
    ["Chin-Up", "反手引体向上", true], ["Chin Up", "反手引体向上", true],
    ["Pull-Up", "引体向上", true], ["Pull Up", "引体向上", true],
    ["Push-Up", "俯卧撑", true], ["Pushups", "俯卧撑", true],
    ["Back Extension", "背部伸展", true], ["Triceps Extension", "肱三头肌伸展", true],
    ["Deadlift", "硬拉", true], ["Squat", "深蹲", true], ["Row", "划船", true],
    ["Curl", "弯举", true], ["Flyes", "飞鸟", true], ["Fly", "飞鸟", true],
    ["Pushdown", "下压", true], ["Pulldown", "下拉", true], ["Pull Down", "下拉", true],
    ["Lunge", "弓步蹲", true], ["Shrug", "耸肩", true], ["Plank", "平板支撑", true],
    ["Crunches", "卷腹", true], ["Crunch", "卷腹", true], ["Sit-Up", "仰卧起坐", true],
    ["Dip", "臂屈伸", true], ["Kickback", "后踢", true], ["Leg Raise", "抬腿", true],
    ["Ab Roller", "腹肌滚轮", true], ["Air Bike", "风阻单车", true],
    ["Ankle Circles", "踝关节绕环", true], ["Arm Circles", "手臂绕环", true],
    ["Around The Worlds", "环绕飞鸟", true], ["Band Pull Apart", "弹力带反向拉开", true],
    ["Band Skull Crusher", "弹力带仰卧臂屈伸", true], ["Barbell Ab Rollout", "杠铃腹肌滚轮", true],
    ["Barbell Side Bend", "杠铃侧屈", true], ["Bicycling, Stationary", "固定单车", true],
    ["Bicycling", "骑行", true], ["Jump Rope", "跳绳", true], ["Step Ups", "踏台阶", true],
    ["Step Up", "踏台阶", true], ["Windmill", "风车式", true], ["Swing", "摆动", true],
    ["Clean", "翻举", true], ["Snatch", "抓举", true], ["Jerk", "挺举", true],
    ["Stretch", "拉伸", true], ["Rotations", "旋转", true], ["Rotation", "旋转", true],
    ["Twist", "转体", true], ["Reach", "伸展", true], ["March", "踏步", true],
    ["Walk", "行走", true], ["Run", "跑步", true], ["Drag", "拖行", true],
    ["Throw", "投掷", true], ["Pull Apart", "反向拉开", true], ["Rollout", "滚轮伸展", true],
    ["Flexion", "屈曲", true], ["Abduction", "外展", true], ["Adduction", "内收", true],
    ["Press", "推举", true], ["Raise", "平举", true],
    ["Bicep", "肱二头肌", false], ["Biceps", "肱二头肌", false],
    ["Tricep", "肱三头肌", false], ["Triceps", "肱三头肌", false],
    ["Hamstring", "腘绳肌", false], ["Adductor", "内收肌", false],
    ["Chest", "胸部", false], ["Shoulder", "肩部", false], ["Back", "背部", false],
    ["Glute", "臀部", false], ["Calf", "小腿", false], ["Forearm", "前臂", false],
    ["Advanced", "进阶", false], ["Beginner", "初级", false], ["Intermediate", "中级", false],
    ["Underhand", "反手", false], ["Overhand", "正手", false], ["Neutral Grip", "对握", false],
    ["Grip", "握距", false], ["Kneeling", "跪姿", false], ["Prone", "俯卧", false],
    ["Supine", "仰卧", false], ["One Arm", "单臂", false], ["Two Arm", "双臂", false],
    ["Dumbbell", "哑铃", false], ["Barbell", "杠铃", false], ["Kettlebell", "壶铃", false],
    ["Smith Machine", "史密斯机", false], ["Resistance Band", "弹力带", false],
    ["Cable", "绳索", false], ["Machine", "器械", false], ["Bodyweight", "徒手", false],
    ["Incline", "上斜", false], ["Decline", "下斜", false], ["Seated", "坐姿", false],
    ["Standing", "站姿", false], ["Lying", "仰卧", false], ["Bent Over", "俯身", false],
    ["Stiff-Legged", "直腿", false], ["Close-Grip", "窄握距", false], ["Wide-Grip", "宽握距", false],
    ["Medium-Grip", "中握距", false], ["Close Grip", "窄握距", false], ["Wide Grip", "宽握距", false],
    ["Medium Grip", "中握距", false], ["Single-Arm", "单臂", false], ["One-Arm", "单臂", false],
    ["Alternating", "交替", false], ["Alternate", "交替", false], ["Reverse", "反向", false],
    ["Front", "前", false], ["Lateral", "侧", false], ["Rear", "后侧", false],
    ["Overhead", "过顶", false], ["Hammer", "锤式", false], ["Arnold", "阿诺德", false]
  ];

  function translateExerciseName(value) {
    var result = value;
    var hasMovement = false;
    exerciseNameRules.forEach(function (rule) {
      var escaped = rule[0].replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
      var pattern = new RegExp("(^|[^A-Za-z])" + escaped + "(?=$|[^A-Za-z])", "ig");
      if (pattern.test(result)) {
        result = result.replace(pattern, function (match, prefix) { return prefix + rule[1]; });
        if (rule[2]) hasMovement = true;
      }
    });
    if (!hasMovement || /[A-Za-z]/.test(result)) return null;
    return result.replace(/\s*[-–]\s*/g, "").replace(/\s+/g, "").trim();
  }

  function translateString(value) {
    if (!value) return value;
    if (Object.prototype.hasOwnProperty.call(ui, value)) return ui[value];
    var lower = value.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(uiLower, lower)) return uiLower[lower];
    if (Object.prototype.hasOwnProperty.call(termLower, lower)) return termLower[lower];
    var exercise = exerciseByName[lower];
    if (exercise && exercise.name) return exercise.name;
    return dynamicText(value);
  }

  function currentExercise() {
    var title = document.querySelector("#app h1.title");
    if (!title) return null;
    var sourceNode = title.querySelector("[data-cn-source]");
    var sourceName = title.getAttribute("data-cn-source") ||
      (sourceNode && sourceNode.getAttribute("data-cn-source")) ||
      title.textContent.trim();
    var key = sourceName.toLowerCase();
    return exerciseByName[key] || exerciseByChineseName[title.textContent.trim().toLowerCase()] || null;
  }

  function translateTextNode(node) {
    var parent = node.parentElement;
    if (!parent || parent.closest("script,style,noscript,textarea,pre,code")) return;
    var raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    var value = raw.trim();
    var translated = null;
    var stepList = parent.closest(".steps");
    if (stepList) {
      var exercise = currentExercise();
      var item = parent.closest("li");
      if (exercise && Array.isArray(exercise.instructions) && item) {
        var index = Array.prototype.indexOf.call(stepList.querySelectorAll("li"), item);
        if (index >= 0 && exercise.instructions[index]) translated = exercise.instructions[index];
      }
    }
    if (translated == null) translated = translateString(value);
    if (translated == null && (parent.matches(".ex-name, h1.title") || parent.closest(".pv-head"))) translated = translateExerciseName(value);
    if (translated && translated !== value) {
      if (!parent.hasAttribute("data-cn-source")) parent.setAttribute("data-cn-source", value);
      var leading = raw.match(/^\s*/)[0];
      var trailing = raw.match(/\s*$/)[0];
      node.nodeValue = leading + translated + trailing;
    }
  }

  function translateAttributes(element) {
    ["placeholder", "title", "aria-label", "alt"].forEach(function (name) {
      if (!element.hasAttribute || !element.hasAttribute(name)) return;
      var value = element.getAttribute(name);
      var translated = translateString(value);
      if (translated && translated !== value) element.setAttribute(name, translated);
    });
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { translateTextNode(node); return; }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    if (node.nodeType === 1) translateAttributes(node);
    var children = Array.prototype.slice.call(node.childNodes || []);
    children.forEach(walk);
  }

  function start() {
    document.documentElement.lang = "zh-CN";
    walk(document.documentElement);
    if (window.__GO2FGYM_CN_OBSERVER__) window.__GO2FGYM_CN_OBSERVER__.disconnect();
    var observer = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (record.type === "characterData") translateTextNode(record.target);
        else if (record.type === "attributes") translateAttributes(record.target);
        else Array.prototype.forEach.call(record.addedNodes || [], walk);
      });
    });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label", "alt"]
    });
    window.__GO2FGYM_CN_OBSERVER__ = observer;
    window.__GO2FGYM_CN_READY__ = true;
  }

  if (document.documentElement) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
