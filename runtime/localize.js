(function () {
  "use strict";
  var locale = window.__GO2FGYM_CN__ || {};
  var ui = locale.ui || {};
  var terms = locale.terms || {};
  var exercises = locale.exercises || {};
  var uiLower = Object.create(null);
  var termLower = Object.create(null);
  var exerciseByName = Object.create(null);
  Object.keys(ui).forEach(function (key) { uiLower[key.toLowerCase()] = ui[key]; });
  Object.keys(terms).forEach(function (key) { termLower[key.toLowerCase()] = terms[key]; });
  Object.keys(exercises).forEach(function (id) {
    var item = exercises[id];
    if (item && item.sourceName) exerciseByName[item.sourceName.toLowerCase()] = item;
  });

  function dynamicText(value) {
    var m;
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
    var sourceName = title.getAttribute("data-cn-source") || title.textContent.trim();
    return exerciseByName[sourceName.toLowerCase()] || null;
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
