"""Persona dashboards: hero + ask bar + widgets for each of the 12 views.

The payload mirrors the frontend components 1:1 (WidgetCard / MetricCard / BulletListCard / ...), so the
web app can render `widgets.items` by `type` with no mapping. Content here is the illustrative PineApp
release-readiness scenario; widgets that have a live source are overlaid in app/api/web.py and flagged
with data_source "live".
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Any
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.core.persona import PERSONAS

SOURCES = [
    {"name": "Workday", "tone": "pulse"},
    {"name": "Outlook + Teams", "tone": "aqua"},
    {"name": "Jira", "tone": "amber"},
    {"name": "ServiceNow", "tone": "coral"},
    {"name": "SharePoint", "tone": "lilac"},
]
DEFAULT_SUGGESTIONS = ["What needs my attention today?", "Prepare me for today's release review."]


# ── widget constructors (field names match the frontend component props) ──────────────
def item(label: str, tone: str = "aqua", tag: str | None = None, tag_tone: str | None = None, id: str | None = None) -> dict[str, Any]:
    out: dict[str, Any] = {"label": label, "tone": tone}
    if tag is not None:
        out["tag"] = tag
    if tag_tone:
        out["tag_tone"] = tag_tone
    if id:
        out["id"] = id
    return out


def _w(id: str, type: str, span: str, **fields: Any) -> dict[str, Any]:
    return {"id": id, "type": type, "span": span, "data_source": "demo", **{k: v for k, v in fields.items() if v is not None}}


def task(id, icon, title, body=None, *, eyebrow=None, tone="aqua", accent=None, progress=None, progress_tone=None, cta=None, span="1"):
    return _w(id, "task", span, icon=icon, title=title, body=body, eyebrow=eyebrow, tone=tone, accent=accent, progress=progress, progress_tone=progress_tone, cta=cta)


def metric(id, icon, title, value=None, *, unit=None, tone="aqua", eyebrow=None, progress=None, body=None, cta=None, span="1"):
    return _w(id, "metric", span, icon=icon, title=title, value=value, unit=unit, value_tone=tone, eyebrow=eyebrow, progress=progress, body=body, cta=cta)


def list_card(id, icon, title, items, *, eyebrow=None, eyebrow_tone=None, count=None, count_caption=None, progress=None, cta=None, span="1"):
    return _w(id, "list", span, icon=icon, title=title, items=items, eyebrow=eyebrow, eyebrow_tone=eyebrow_tone, count=count, count_caption=count_caption, progress=progress, cta=cta)


def recommendation(id, title, body, cta, span="full"):
    return _w(id, "recommendation", span, title=title, body=body, cta=cta, eyebrow="Smart Recommendations")


def live_quote(id, speaker, quote, span="2"):
    return _w(id, "live_quote", span, speaker=speaker, quote=quote)


def email_draft(id, body, span="2"):
    return _w(id, "email_draft", span, title="Follow-up email", eyebrow="Outlook", body=body, cta="Generate Outlook Follow-Up")


def decision_widget(id, decision_id, span="2"):
    return _w(id, "decision", span, decision_id=decision_id)


# ── decisions (also served by GET /decisions/{id}) ─────────────────────────────────────
DECISIONS: dict[str, dict[str, Any]] = {
    "pineapp-go-live": {
        "id": "pineapp-go-live",
        "title": "PineApp go-live",
        "due": "12:45 PM",
        "recommendation": "Conditional approval keeps the June 16 date and protects accessibility commitments.",
        "confidence": 88,
        "default_option": "conditional",
        "options": [
            {"id": "approve", "title": "Approve Launch", "title_tone": "pulse", "detail": "Go live June 16 with no conditions."},
            {"id": "conditional", "title": "Conditional Approval", "title_tone": "aqua", "detail": "Go live June 16 if a11y items close by Friday.", "recommended": True},
            {"id": "delay", "title": "Delay Launch", "title_tone": "amber", "detail": "Move to June 23. Costs about 210 staff hours."},
        ],
        "rationale": [
            {"label": "Testing 94% · above 90% threshold", "tone": "pulse"},
            {"label": "Stakeholders 5 of 6 aligned", "tone": "pulse"},
            {"label": "2 a11y items open · owner assigned", "tone": "amber"},
        ],
        "next_steps": {
            "approve": ["Notify stakeholders of unconditional go-live", "Update the launch plan to June 16"],
            "conditional": ["Notify stakeholders of the Friday accessibility condition", "Keep June 16 in the launch plan", "Track the 2 accessibility items to closure"],
            "delay": ["Notify stakeholders of the move to June 23", "Re-plan communications and training", "Review the 210 staff-hour impact"],
        },
    }
}


# ── time helpers ──────────────────────────────────────────────────────────────────────
def _now(tz: str) -> datetime:
    try:
        return datetime.now(ZoneInfo(tz))
    except (ZoneInfoNotFoundError, ValueError):
        return datetime.now(timezone.utc)


def period_of_day(tz: str) -> str:
    hour = _now(tz).hour
    return "morning" if hour < 12 else "afternoon" if hour < 17 else "evening"


def _stamp(tz: str) -> str:
    now = _now(tz)
    return f"{now.strftime('%A')} · {now.strftime('%I:%M %p').lstrip('0')}"


# ── the 12 views ──────────────────────────────────────────────────────────────────────
def _developer(slug: str, tz: str) -> dict[str, Any]:
    first = PERSONAS["developer"]["first_name"]
    if slug == "morning-brief":
        return dict(
            hero={"eyebrow": _stamp(tz), "title": f"Good {period_of_day(tz)}, {first}",
                  "body": "You have a PineApp Feature Validation Review at 12:00 PM. I cleared 6 routine items overnight and saved you about 40 minutes.",
                  "pills": ["3 priorities", "3 auto-drafted", "18 min prep"]},
            ask="What should I focus on before 12 PM?", suggestions=None,
            widgets=[
                task("a11y-checklist", "accessibility", "Accessibility Checklist", "4 of 11 WCAG checks still need sign-off before the review.", eyebrow="Priority · due 11:30", accent="coral", progress=64, cta="Resume checklist"),
                task("doc-review", "file", "Documentation Review", "Release notes v2.4 have 3 suggested edits from the UX team.", eyebrow="Priority · 12 min", accent="amber", progress=40, cta="Review edits"),
                task("training-validation", "training", "Training Content Validation", "23 comments summarized into 3 themes: clarity, length, and navigation.", eyebrow="Priority · 6 min", accent="aqua", progress=30, cta="See themes"),
                task("pto-draft", "plane", "PTO Draft Detected", "Fri, Jun 20 – Mon, Jun 23 · 2 days. No coverage conflicts found.", eyebrow="Detected from your calendar", tone="pulse", cta="Submit request"),
                task("timesheet", "timer", "Timesheet 84% Complete", "6.5 hours need confirmation for Thursday and Friday.", eyebrow="Auto-filled from Jira + calendar", progress=84, progress_tone="aqua", cta="Confirm entries"),
                task("weekly-accomplishments", "trophy", "Weekly Accomplishments Ready", "Shipped 2 PineApp features and resolved 5 accessibility defects.", eyebrow="Drafted from 14 activities", tone="amber", cta="Review & share"),
            ])
    if slug == "meeting-preparation":
        return dict(
            hero={"eyebrow": "PineApp Feature Validation Review · 12:00 PM", "title": "You are 72% prepared",
                  "body": "I assembled everything from Jira, Teams, SharePoint, and the employee testing survey into one workspace.",
                  "pills": ["Sophia Lee", "Daniel Morgan", "UX Team", "Communications"]},
            ask="Explain the latest stakeholder feedback", suggestions=None,
            widgets=[
                list_card("my-contributions", "briefcase", "My Contributions", [item("Shift swap flow redesign", "pulse", "Shipped"), item("Screen reader labels", "pulse", "Shipped"), item("Offline mode", "amber", "In QA")]),
                metric("employee-feedback", "message", "Employee Feedback Summary", "87%", unit="task success", tone="pulse", eyebrow="142 employees tested", body="Nurses love the one-tap shift swap. Navigation labels confused 1 in 5 testers.", span="2"),
                list_card("open-questions", "help", "Open Questions", [item("Who owns the training video refresh?", "muted"), item("Can offline mode ship in phase 2?", "muted")]),
                list_card("supporting-materials", "book", "Supporting Materials", [item("Release notes v2.4", "muted", "Doc"), item("Testing readout", "muted", "Deck"), item("A11y audit", "muted", "PDF")], cta="Open all in one view"),
                list_card("exec-questions", "sparkle", "Potential Executive Questions", [item("What is the adoption risk for night shift?", "coral"), item("Are we ready to support 18k employees?", "aqua"), item("What happens if we delay a week?", "amber")], eyebrow="Predicted by AI", cta="Draft my answers", span="2"),
            ])
    if slug == "meeting-summary":
        return dict(
            hero={"eyebrow": "Review ended 12:46 PM · 46 min", "title": "Launch approved",
                  "body": "PineApp launches Monday, June 16. One condition: close the 2 accessibility items by Friday.",
                  "pills": ["3 decisions", "5 action items", "2 assigned to you"]},
            ask="What do I owe the team after this meeting?", suggestions=None,
            widgets=[
                list_card("decisions-made", "check-circle", "Decisions Made", [item("Launch PineApp on June 16", "pulse"), item("Offline mode moves to phase 2", "pulse"), item("Use a two-sentence frontline message", "pulse")]),
                list_card("action-items", "list", "Action Items", [item("Close 2 a11y defects", "coral", "Fri"), item("Update nav labels", "muted", "Thu"), item("Refresh training video", "muted", "Jun 20"), item("Publish comms", "muted", "Jun 13")]),
                list_card("assigned-followups", "users", "Assigned Follow-ups", [item("Alex Rodriguez", "aqua", "2 items"), item("UX Team", "pulse", "1 item"), item("Communications", "amber", "2 items")]),
                email_draft("followup-email", "Draft a recap with decisions, owners, and dates for all 6 attendees."),
            ])
    if slug == "employee-action-center":
        return dict(
            hero={"eyebrow": "Routine work, handled", "title": "4 items ready for one tap",
                  "body": "I pre-filled everything from your calendar, Jira, and Workday. Review, then approve in one step.",
                  "pills": ["Saves ~25 min", "Policy checked"]},
            ask="Submit everything that is ready", suggestions=None,
            widgets=[
                list_card("timesheet-assistant", "timer", "Timesheet · 34 of 40 hrs", [item("Thu · PineApp QA", "aqua", "3.5h"), item("Fri · Release review", "amber", "3.0h")], eyebrow="Timesheet Assistant", eyebrow_tone="aqua", progress=85, cta="Review suggested entries"),
                task("pto-assistant", "plane", "PTO · Jun 20–23", "2 days, 16 hours. 64 hours remain after this request. Coverage: Jordan K.", eyebrow="PTO Assistant", tone="pulse", cta="Submit request"),
                task("accomplishments", "trophy", "Week of June 9", "Shipped shift swap redesign, fixed 5 a11y defects, and led a usability session.", eyebrow="Accomplishments", cta="Review & submit"),
                task("unified-approval", "clipboard", "Approve all 3 at once", "One confirmation sends to Workday, ServiceNow, and Viva Goals.", eyebrow="Unified Approval", tone="amber", cta="Approve all", span="2"),
            ])
    raise KeyError(slug)


def _product_owner(slug: str, tz: str) -> dict[str, Any]:
    if slug == "leadership-dashboard":
        return dict(
            hero={"eyebrow": "PineApp · review at 12:00 PM", "title": "Release readiness 91%",
                  "body": "Up 6 points since Friday. Two accessibility items and the training video are the only remaining gaps.",
                  "rings": [{"name": "Readiness", "value": 91, "tone": "pulse", "caption": "91%"}]},
            ask="What needs my attention today?", suggestions=["Prepare me for today's release review.", "Summarize pending approvals."],
            widgets=[
                metric("stakeholder-sentiment", "smile", "Stakeholder Sentiment", "4.4", unit="of 5 · trending up", body="Communications is cautious; UX and Ops are confident."),
                metric("team-capacity", "users", "Team Capacity", "78%", unit="allocated this sprint", progress=78),
                list_card("pending-decisions", "scale", "Pending Decisions", [item("Offline mode scope", "amber"), item("Comms launch date", "aqua")], count="3", count_caption="before 12 PM"),
                metric("launch-confidence", "target", "Launch Confidence", "High", unit="model confidence 0.88", tone="pulse", progress=88),
                metric("employee-requests", "clipboard", "Employee Requests", "7", unit="3 PTO · 4 ServiceNow", cta="Review together"),
                recommendation("move-offline-mode", "Move offline mode to phase 2", "Shipping without it raises readiness to 96% and protects the June 16 date.", "Add to agenda"),
            ])
    if slug == "review-readiness-center":
        return dict(
            hero={"eyebrow": "Executive summary", "title": "Ready to launch, with one condition",
                  "body": "Testing, business, and communications are on track. Accessibility needs 2 fixes, owned by Alex, due Friday.",
                  "pills": ["Testing 94%", "Business 90%", "Comms 86%"]},
            ask="What decisions should I make before today's review?", suggestions=None,
            widgets=[
                metric("testing-results", "shield", "Testing Results", "94%", unit="312 of 332 scenarios pass", tone="pulse", progress=94),
                metric("business-readiness", "briefcase", "Business Readiness", "90%", unit="ops, support, training", progress=90),
                metric("comms-readiness", "megaphone", "Communication Readiness", "86%", unit="frontline message pending", tone="amber", progress=86),
                metric("launch-forecast", "trend", "Launch Forecast", "82%", unit="adoption at 30 days", tone="lilac", body="82% employee adoption expected within 30 days, led by nursing and pharmacy."),
                list_card("approval-center", "clipboard", "3 sign-offs needed", [item("Accessibility exception", "amber", "You"), item("Comms plan", "aqua", "You"), item("Go-live", "pulse", "Daniel")], eyebrow="Approval Center", eyebrow_tone="aqua", cta="Sign my 2 approvals", span="2"),
            ])
    if slug == "meeting-companion":
        return dict(
            hero={"eyebrow": "Live · 00:23:14 · listening", "title": "PineApp review in progress",
                  "body": "I am capturing decisions, risks, and owners as they come up. Nothing is shared until you confirm.",
                  "pills": ["6 attendees", "Transcript on"]},
            ask="Are we aligned enough to recommend launch?", suggestions=None,
            widgets=[
                live_quote("live-quote", "Daniel Morgan", "If accessibility closes by Friday, I am comfortable going ahead."),
                list_card("live-decisions", "flag", "Live Decisions Feed", [item("12:31 · Offline mode moves to phase 2", "pulse"), item("12:27 · Launch date June 16", "pulse"), item("12:19 · Accessibility is a launch condition", "amber")], span="2"),
                list_card("risks-raised", "alert", "Risks Raised", [item("Night shift training reach", "amber", "Med", "amber"), item("Help desk volume week 1", "amber", "Low", "muted")]),
                list_card("action-capture", "list", "Action Capture", [item("Alex · close a11y items", "muted", "Fri"), item("Comms · new message", "muted", "Thu")], cta="Confirm actions"),
                metric("stakeholder-alignment", "users", "Stakeholder Alignment", "5 / 6", unit="support launch", tone="lilac", progress=83),
                task("launch-recommendation", "sparkle", "Recommend: conditional approval", "Launch June 16 if accessibility items close by Friday.", eyebrow="Launch Recommendation", tone="pulse", cta="Share with Daniel"),
            ])
    if slug == "management-action-center":
        return dict(
            hero={"eyebrow": "Your team, consolidated", "title": "9 approvals, one place",
                  "body": "I checked each request against policy, coverage, and sprint capacity. Everything here is low risk.",
                  "pills": ["Policy checked", "Coverage checked"]},
            ask="Summarize pending approvals", suggestions=None,
            widgets=[
                list_card("pto-approval-queue", "plane", "3 requests", [item("Alex Rodriguez · Jun 20–23", "pulse", "2d"), item("Priya Nair · Jul 3", "pulse", "1d"), item("Marcus Hall · Jul 7–11", "pulse", "5d")], eyebrow="PTO Approval Queue", eyebrow_tone="pulse", cta="Approve all 3"),
                task("team-recognition", "trophy", "Alex earned a Golden Pineapple", "5 accessibility fixes lifted readiness by 4 points. A nomination is drafted.", eyebrow="Team Recognition", tone="amber", cta="Send nomination"),
                # Overlaid with live ServiceNow approvals in app/api/web.py when ServiceNow is configured.
                list_card("servicenow-approvals", "clipboard", "4 requests", [item("Figma seat · Priya", "aqua", "$15"), item("Monitor · Marcus", "aqua", "$289"), item("VPN access · contractor", "aqua", "—")], eyebrow="ServiceNow Approvals", eyebrow_tone="aqua", cta="Approve all 4"),
                task("workload-distribution", "bars", "Alex is at 112% capacity", "Move the training video refresh to Priya, who is at 64%.", eyebrow="Workload Distribution", tone="coral", cta="Rebalance"),
            ])
    raise KeyError(slug)


def _tech_lead(slug: str, tz: str) -> dict[str, Any]:
    first = PERSONAS["tech-lead"]["first_name"]
    if slug == "enterprise-command-center":
        return dict(
            hero={"eyebrow": "Only exceptions surfaced · 41 items handled", "title": f"Good {period_of_day(tz)}, {first}",
                  "body": "Three programs need you this week. One decision is due today.",
                  "rings": [{"name": "PineApp", "value": 91, "tone": "pulse", "caption": "91% ready"},
                            {"name": "ImpactAI", "value": 78, "tone": "amber", "caption": "78% ready"},
                            {"name": "Apex", "value": 100, "tone": "aqua", "caption": "Ready"}]},
            ask="What needs my attention today?", suggestions=["Prepare me for today's release review.", "Summarize pending approvals."],
            widgets=[
                metric("portfolio-health", "briefcase", "Portfolio Health", "12", unit="programs · 10 on track", tone="pulse", progress=83),
                metric("adoption-signals", "trend", "Adoption Signals", "+18%", unit="AI tool usage this month"),
                metric("workforce-insights", "users", "Workforce Insights", "81%", unit="engagement · 3 teams overloaded", tone="lilac"),
                list_card("strategic-risks", "alert", "Strategic Risks", [item("ImpactAI data agreement", "coral", "High", "coral"), item("Epic upgrade window", "amber", "Med", "amber")]),
                list_card("exec-attention", "target", "One decision today, two this week", [item("PineApp go-live", "pulse", "Today"), item("ImpactAI escalation", "amber", "Wed"), item("FY27 AI budget", "aqua", "Fri")], eyebrow="Executive Attention Areas", eyebrow_tone="aqua", span="2"),
            ])
    if slug == "executive-review-workspace":
        return dict(
            hero={"eyebrow": "PineApp · prepared for you in 2 minutes", "title": "Low risk, high employee value",
                  "body": "PineApp removes about 11,000 hours a year of shift coordination work across 18,000 employees.",
                  "pills": ["$1.2M annual value", "82% adoption forecast"]},
            ask="What should I know before approving launch?", suggestions=None,
            widgets=[
                metric("business-impact", "bars", "Business Impact Forecast", "$1.2M", unit="annual productivity value", tone="pulse"),
                metric("adoption-forecast", "trend", "Adoption Forecast", "82%", unit="within 30 days", progress=82),
                metric("launch-readiness", "gauge", "Launch Readiness Analysis", "91%", unit="up 6 pts since Friday", tone="pulse", progress=91),
                task("employee-impact", "heart", "Employee Impact Summary", "Nurses save about 14 minutes per shift on swaps. Night shift needs targeted training.", tone="lilac"),
                list_card("talking-points", "message", "For your opening remarks", [item("Celebrates the Warmer Side of Care", "muted"), item("Built with 142 frontline testers", "muted"), item("Accessibility is non-negotiable", "muted")], eyebrow="Strategic Talking Points", eyebrow_tone="aqua", cta="Copy to notes", span="2"),
            ])
    if slug == "decision-center":
        d = DECISIONS["pineapp-go-live"]
        return dict(
            hero={"eyebrow": f"{d['title']} · decision due {d['due']}", "title": "How would you like to proceed?",
                  "body": "I will route your decision, notify stakeholders, and update the launch plan automatically."},
            ask="What happens if I choose conditional approval?", suggestions=None,
            widgets=[decision_widget("go-live-decision", d["id"])])
    if slug == "leadership-action-center":
        return dict(
            hero={"eyebrow": "Governing by exception", "title": "2 high-risk approvals",
                  "body": "38 routine approvals were handled by your delegated policies this week.",
                  "pills": ["38 auto-approved", "0 policy breaches"]},
            ask="What are tomorrow's strategic priorities?", suggestions=None,
            widgets=[
                list_card("high-risk-approvals", "shield", "2 need your judgment", [item("ImpactAI vendor contract", "coral", "$840K"), item("Prod access exception", "amber", "Security")], eyebrow="High-Risk Approvals Only", eyebrow_tone="coral", cta="Review both"),
                metric("workforce-summary", "users", "Workforce Summary", "1,240", unit="T&D employees · 96% staffed"),
                metric("engagement-insights", "smile", "Engagement Insights", "+7 pts", unit="after PineApp pilot", tone="pulse"),
                metric("portfolio-trends", "target", "Portfolio Trends", None, tone="lilac", body="Delivery predictability rose from 71% to 84% this quarter.", progress=84),
                list_card("tomorrow-priorities", "calendar", "3 things that matter", [item("Unblock ImpactAI data agreement", "muted"), item("Review FY27 AI budget", "muted"), item("Recognize the PineApp team", "muted")], eyebrow="Tomorrow's Strategic Priorities", eyebrow_tone="amber", cta="Block focus time", span="2"),
            ])
    raise KeyError(slug)


_BUILDERS = {"developer": _developer, "product-owner": _product_owner, "tech-lead": _tech_lead}


def build_view(persona: str, slug: str, tz: str = "UTC") -> dict[str, Any]:
    """Return the full payload for one persona view. Raises KeyError for an unknown persona or view."""
    if persona not in _BUILDERS:
        raise KeyError(persona)
    raw = _BUILDERS[persona](slug, tz)
    ask = raw["ask"]
    suggestions = [ask, *(raw["suggestions"] or DEFAULT_SUGGESTIONS)]
    chips = [s for i, s in enumerate(suggestions) if s not in suggestions[:i]]
    handled = PERSONAS[persona]["handled"]
    title = next(v["title"] for v in PERSONAS[persona]["views"] if v["slug"] == slug)
    return {
        "persona": persona,
        "view": slug,
        "title": title,
        "period": period_of_day(tz),
        "hero": raw["hero"],
        "ask": {"placeholder": ask, "suggestions": chips, "connected_to": "Connected to Workday, Outlook, Jira, ServiceNow, Teams"},
        "widgets": {"title": f"Assembled for you · {len(raw['widgets'])} widgets from 5 systems", "items": raw["widgets"]},
        "sources": [{**s, "status": "synced"} for s in SOURCES],
        "handled": handled,
        "voice_quote": ask,
    }
