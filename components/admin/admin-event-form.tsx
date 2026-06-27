"use client";

import { CheckCircle2, ChevronDown, Lightbulb, Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import { categoryOptions } from "@/lib/mock-data";
import type { EventStatus, VerifiedOutcome } from "@/lib/types";

const managementStages: Array<{ value: EventStatus; label: string; detail: string }> = [
  { value: "draft", label: "创建", detail: "整理事件信息" },
  { value: "active", label: "进行中", detail: "允许新预测" },
  { value: "closed", label: "已截止", detail: "等待验证" },
  { value: "resolved", label: "已验证", detail: "录入最终结果" },
  { value: "invalid", label: "无效", detail: "说明原因" }
];

export function AdminEventForm() {
  const [status, setStatus] = useState<EventStatus>("draft");
  const [outcome, setOutcome] = useState<VerifiedOutcome>("yes");
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <form className="admin-form surface-card" onSubmit={handleSubmit}>
      <div className="card-section-heading">
        <div>
          <p className="section-kicker">创建与验证</p>
          <h2>事件表单</h2>
        </div>
        <span className="admin-form-icon"><Plus size={18} /></span>
      </div>

      {saved ? (
        <div className="admin-success">
          <CheckCircle2 size={17} />
          已更新本地 UI 预览，尚未写入任何服务端数据。
        </div>
      ) : null}

      <fieldset className="stage-selector">
        <legend>事件阶段 <b>*</b></legend>
        <div>
          {managementStages.map((stage) => (
            <button
              className={status === stage.value ? "stage-option stage-selected" : "stage-option"}
              key={stage.value}
              onClick={() => { setStatus(stage.value); setSaved(false); }}
              type="button"
            >
              <strong>{stage.label}</strong>
              <span>{stage.detail}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label>
        事件标题 <b>*</b>
        <input required defaultValue="例如：苹果会在年内发布折叠屏 iPhone 吗？" />
      </label>
      <label>
        事件分类 <b>*</b>
        <span className="select-wrap">
          <select defaultValue="technology" required>
            {categoryOptions.map((category) => <option key={category.key} value={category.key}>{category.label}</option>)}
          </select>
          <ChevronDown size={16} />
        </span>
      </label>
      <div className="form-three-columns">
        <label>开始日期 <b>*</b><input defaultValue="2026-06-01" required type="date" /></label>
        <label>截止日期 <b>*</b><input defaultValue="2026-12-31" required type="date" /></label>
        <label>预计验证 <b>*</b><input defaultValue="2027-01-10" required type="date" /></label>
      </div>
      <label>
        事件说明
        <textarea defaultValue="用简短背景说明帮助用户理解这个未来事件。" rows={3} />
      </label>
      <label>
        结算规则 <b>*</b>
        <textarea defaultValue="明确说明 Yes 与 No 的可验证条件。" required rows={3} />
      </label>
      <label>
        结算来源 <b>*</b>
        <input defaultValue="官方公告、公开数据页面或权威机构发布信息" required />
      </label>
      {status === "resolved" ? (
        <label>
          最终结果 <b>*</b>
          <span className="select-wrap">
            <select onChange={(event) => setOutcome(event.target.value as VerifiedOutcome)} value={outcome}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            <ChevronDown size={16} />
          </span>
        </label>
      ) : null}
      {status === "invalid" ? (
        <label>
          无效原因 <b>*</b>
          <textarea
            defaultValue="结算来源失效，或题目定义出现重大歧义，导致无法可靠验证。"
            required
            rows={3}
          />
        </label>
      ) : null}
      <div className="admin-checks">
        <label><input defaultChecked type="checkbox" /> 显示在首页</label>
        <label><input checked={status === "active"} readOnly type="checkbox" /> 允许新预测</label>
        <label><input type="checkbox" /> 允许讨论</label>
      </div>
      <button className="primary-action admin-submit" type="submit">
        {status === "invalid" ? "生成无效预览" : status === "resolved" ? "生成结算预览" : status === "closed" ? "生成截止预览" : "生成事件预览"}
      </button>
      <div className="admin-tip">
        <Lightbulb size={17} />
        <p>事件从创建到截止，再到验证，都必须保留明确的时间、规则与公开来源。</p>
      </div>
    </form>
  );
}

