"use client";

import Link from "next/link";
import { CheckCircle2, ChevronDown, Lightbulb, PencilLine, Plus } from "lucide-react";
import { useState } from "react";
import { saveAdminEventAction } from "@/lib/admin-event-actions";
import {
  canSelectEventStatus,
  isEventDefinitionLocked,
  isTerminalEventStatus
} from "@/lib/event-lifecycle";
import type { AdminCategoryOption, AdminEventRecord } from "@/lib/admin-events";
import type { EventStatus, VerifiedOutcome } from "@/lib/types";

const managementStages: Array<{ value: EventStatus; label: string; detail: string }> = [
  { value: "draft", label: "创建", detail: "整理事件信息" },
  { value: "active", label: "进行中", detail: "允许新预测" },
  { value: "closed", label: "已截止", detail: "等待验证" },
  { value: "resolved", label: "已验证", detail: "录入最终结果" },
  { value: "invalid", label: "无效", detail: "说明原因" }
];

type AdminEventFormProps = {
  categories: AdminCategoryOption[];
  selectedEvent?: AdminEventRecord;
  notice?: {
    tone: "success" | "error";
    text: string;
  };
};

const createDefaults = {
  startDate: "2026-06-01",
  closeDate: "2026-12-31",
  resolutionDate: "2027-01-10",
  description: "用简短背景说明帮助用户理解这个未来事件。",
  resolutionRule: "明确说明 Yes 与 No 的可验证条件。",
  resolutionSource: "官方公告、公开数据页面或权威机构发布信息"
};

function getSubmitLabel(status: EventStatus, isEditing: boolean, isLocked: boolean) {
  if (isLocked) {
    return "事件已锁定";
  }
  if (isEditing) {
    return status === "resolved" ? "保存验证结果" : status === "invalid" ? "保存无效原因" : "保存事件";
  }
  return status === "resolved" ? "创建并验证" : status === "invalid" ? "创建为无效" : "创建事件";
}

export function AdminEventForm({ categories, selectedEvent, notice }: AdminEventFormProps) {
  const [status, setStatus] = useState<EventStatus>(selectedEvent?.status ?? "draft");
  const [outcome, setOutcome] = useState<VerifiedOutcome>(selectedEvent?.verifiedOutcome ?? "yes");
  const isEditing = Boolean(selectedEvent);
  const currentStatus = selectedEvent?.status ?? null;
  const definitionLocked = currentStatus ? isEventDefinitionLocked(currentStatus) : false;
  const terminalLocked = currentStatus ? isTerminalEventStatus(currentStatus) : false;

  return (
    <form action={saveAdminEventAction} className="admin-form surface-card">
      <input name="eventId" type="hidden" value={selectedEvent?.id ?? ""} />
      <input name="status" type="hidden" value={status} />
      <div className="card-section-heading">
        <div>
          <p className="section-kicker">创建与验证</p>
          <h2>{isEditing ? "编辑事件" : "事件表单"}</h2>
        </div>
        <span className="admin-form-icon">{isEditing ? <PencilLine size={18} /> : <Plus size={18} />}</span>
      </div>

      {selectedEvent ? (
        <div className="admin-selection-row">
          <span>正在编辑：{selectedEvent.id}</span>
          <Link href="/admin/events">创建新事件</Link>
        </div>
      ) : null}

      {notice ? (
        <div className={notice.tone === "error" ? "admin-message admin-error" : "admin-message admin-success"}>
          <CheckCircle2 size={17} />
          {notice.text}
        </div>
      ) : null}

      <fieldset className="stage-selector">
        <legend>事件阶段 <b>*</b></legend>
        <div>
          {managementStages.map((stage) => (
            <button
              className={status === stage.value ? "stage-option stage-selected" : "stage-option"}
              disabled={terminalLocked || !canSelectEventStatus(currentStatus, stage.value)}
              key={stage.value}
              onClick={() => setStatus(stage.value)}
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
        <input
          defaultValue={selectedEvent?.title ?? ""}
          name="title"
          placeholder="例如：苹果会在年内发布折叠屏 iPhone 吗？"
          readOnly={definitionLocked}
          required
        />
      </label>
      <label>
        事件分类 <b>*</b>
        {definitionLocked ? <input name="categoryKey" type="hidden" value={selectedEvent?.categoryKey} /> : null}
        <span className="select-wrap">
          <select defaultValue={selectedEvent?.categoryKey ?? "technology"} disabled={definitionLocked} name="categoryKey" required>
            {categories.map((category) => <option key={category.key} value={category.key}>{category.label}</option>)}
          </select>
          <ChevronDown size={16} />
        </span>
      </label>
      <div className="form-three-columns">
        <label>
          开始日期 <b>*</b>
          <input defaultValue={selectedEvent?.startDate ?? createDefaults.startDate} name="startDate" readOnly={definitionLocked} required type="date" />
        </label>
        <label>
          截止日期 <b>*</b>
          <input defaultValue={selectedEvent?.closeDate ?? createDefaults.closeDate} name="closeDate" readOnly={definitionLocked} required type="date" />
        </label>
        <label>
          预计验证 <b>*</b>
          <input defaultValue={selectedEvent?.resolutionDate ?? createDefaults.resolutionDate} name="resolutionDate" readOnly={definitionLocked} required type="date" />
        </label>
      </div>
      <label>
        事件说明 <b>*</b>
        <textarea
          defaultValue={selectedEvent?.description ?? createDefaults.description}
          name="description"
          readOnly={definitionLocked}
          required
          rows={3}
        />
      </label>
      <label>
        结算规则 <b>*</b>
        <textarea
          aria-readonly={definitionLocked}
          defaultValue={selectedEvent?.resolutionRule ?? createDefaults.resolutionRule}
          name="resolutionRule"
          readOnly={definitionLocked}
          required
          rows={3}
        />
      </label>
      <label>
        结算来源 <b>*</b>
        <input
          aria-readonly={definitionLocked}
          defaultValue={selectedEvent?.resolutionSource ?? createDefaults.resolutionSource}
          name="resolutionSource"
          readOnly={definitionLocked}
          required
        />
      </label>
      {status === "resolved" ? (
        <>
          <label>
            最终结果 <b>*</b>
            <span className="select-wrap">
              <select disabled={terminalLocked} name="verifiedOutcome" onChange={(event) => setOutcome(event.target.value as VerifiedOutcome)} value={outcome}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
              <ChevronDown size={16} />
            </span>
          </label>
          <label>
            结果说明 <b>*</b>
            <textarea
              defaultValue={selectedEvent?.outcomeSummary || "根据结算来源，最终可验证结果为 Yes / No。"}
              name="outcomeSummary"
              readOnly={terminalLocked}
              required
              rows={3}
            />
          </label>
        </>
      ) : null}
      {status === "invalid" ? (
        <label>
          无效原因 <b>*</b>
          <textarea
            defaultValue={selectedEvent?.invalidReason || "结算来源失效，或题目定义出现重大歧义，导致无法可靠验证。"}
            name="invalidReason"
            readOnly={terminalLocked}
            required
            rows={3}
          />
        </label>
      ) : null}
      <div className="admin-checks">
        <label><input checked={status !== "draft"} readOnly type="checkbox" /> 显示在前台</label>
        <label><input checked={status === "active"} readOnly type="checkbox" /> 允许新预测</label>
        <label><input checked={status === "closed"} readOnly type="checkbox" /> 等待验证</label>
      </div>
      <button className="primary-action admin-submit" disabled={terminalLocked} type="submit">
        {getSubmitLabel(status, isEditing, terminalLocked)}
      </button>
      <div className="admin-tip">
        <Lightbulb size={17} />
        <p>事件从创建到截止，再到验证，都必须保留明确的时间、规则与公开来源。</p>
      </div>
    </form>
  );
}
