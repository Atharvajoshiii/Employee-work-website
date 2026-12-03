"""Static, fictional employee-day context for the PinePal voice demo."""

import json


_DEMO_CONTEXT = {
    "demo_only": True,
    "employee": "Jeremy",
    "role": "Tech & Development Consultant",
    "project": "Healthcare platform rollout",
    "demo_date": "Monday, October 26, 2026",
    "tomorrow": "Tuesday, October 27, 2026",
    "mood_options": ["Great", "Doing okay", "A little tired", "Stressed", "Tell me more"],
    "priorities": [
        "Prepare for the 10:00 AM Healthcare Platform project alignment meeting",
        "Resolve two open technical dependencies before sprint planning",
        "Prepare the next development sprint and check team availability",
    ],
    "pending_tasks_near_deadline": [
        "Confirm technical dependencies (owner: Jeremy, pending)",
        "Finalise sprint scope (owner: Jeremy, pending)",
    ],
    "schedule": [
        {"time": "10:00 AM", "event": "Healthcare platform alignment", "support": "Prepare meeting brief"},
        {"time": "11:30 AM", "event": "Technical follow-ups", "support": "Capture decisions and actions"},
        {"time": "2:00 PM", "event": "Sprint planning", "support": "Draft sprint plan"},
        {"time": "4:30 PM", "event": "Delivery check-in", "support": "Review progress and dependencies"},
        {"time": "5:30 PM", "event": "Daily reflection", "support": "Summarise progress and well-being"},
    ],
    "morning_briefing": {
        "schedule": [
            {"time": "10:00 AM", "event": "Baptist Platform Alignment"},
            {"time": "11:30 AM", "event": "Technical Dependency Review"},
            {"time": "2:00 PM", "event": "Sprint 24 Planning"},
            {"time": "4:30 PM", "event": "Delivery Checkpoint"},
            {"time": "5:30 PM", "event": "Daily Reflection"},
        ],
        "priorities": [
            "Confirm the location search API response before UI integration.",
            "Location permission edge cases remain unresolved.",
            "Daniel will be on planned leave October 29–30.",
            "QA needs a confirmed integration build before end-to-end testing.",
        ],
    },
    "meeting": {
        "title": "Baptist Health — Patient Platform Modernization (BHC-PPM)",
        "objective": "Improve the digital patient experience through appointment discovery, provider search and location-based navigation.",
        "documents": [
            "Project update email",
            "Sprint dependency summary",
            "Technical architecture document",
            "Open issues and dependency summary",
        ],
        "talking_points": [
            "Review outstanding dependencies",
            "Confirm Sprint 24 readiness",
            "Review ownership options",
            "Agree on owners and timelines",
        ],
        "dependency_warning": "Two dependencies remain unresolved. Consider confirming their owners before finalising the sprint timeline.",
        "architecture_summary": "The platform supports appointment discovery, provider search and location-based navigation. The location search API response needs confirming before UI integration, and location permission edge cases remain unresolved.",
        "architecture_document_preview": {
            "title": "Technical architecture document",
            "sections": [
                {
                    "heading": "Product objective",
                    "body": "Improve the digital patient experience through appointment discovery, provider search and location-based navigation.",
                },
                {
                    "heading": "Location search integration",
                    "body": "Confirm the location search API response before UI integration. Location permission edge cases remain unresolved and need review before the integration is considered ready.",
                },
                {
                    "heading": "Sprint readiness",
                    "body": "Review the outstanding dependencies, confirm Sprint 24 readiness, review ownership options and agree on owners and timelines.",
                },
            ],
        },
        "attention_items": [
            "Two dependencies remain unresolved",
            "Confirm their owners before finalising the sprint timeline",
        ],
    },
    "meeting_reminder": {
        "title": "Your project alignment meeting starts in 20 minutes.",
        "body": "Your briefing is ready.",
        "action": "View briefing",
        "illustrative_only": True,
    },
    "meeting_outcomes": {
        "summary": "The team aligned on the healthcare platform rollout scope and identified two dependencies to resolve before committing the sprint timeline.",
        "follow_ups": [
            {"task": "Confirm technical dependencies", "owner": "Jeremy", "status": "Pending"},
            {"task": "Finalise sprint scope", "owner": "Jeremy", "status": "Pending"},
            {"task": "Validate developer availability", "owner": "Project lead", "status": "Pending"},
        ],
    },
    "sprint_plan_example": {
        "scope": ["API integration", "Authentication updates", "Integration testing"],
        "open_dependencies": ["API integration dependency", "Authentication update dependency"],
        "insights": {
            "scope": "Prioritised stories from the project meeting",
            "dependencies": "Two technical dependencies need follow-up",
            "team_availability": "Two developers have planned leave",
            "delivery_risk": "Work assigned to absent developers may be delayed",
            "recommendation": "Review ownership and redistribute selected stories",
        },
        "follow_up_actions": [
            {"action": "Confirm API readiness", "owner": "Technical Lead", "due_date": "Oct 29"},
            {"action": "Review location permission edge cases", "owner": "Proposed backup developer", "due_date": "Oct 30"},
            {"action": "Confirm testing dependencies", "owner": "QA Engineer", "due_date": "Oct 30"},
        ],
        "availability_conflicts": [
            {"work": "API integration", "current_owner": "Developer A (on planned leave)", "suggested_owner": "Developer C", "reason": "Relevant integration experience and illustrative availability"},
            {"work": "Authentication updates", "current_owner": "Developer B (on planned leave)", "suggested_owner": "Developer D", "reason": "Illustrative availability"},
            {"work": "Integration testing", "current_owner": "Dependent on API work", "suggested_owner": "Review sequencing and capacity", "reason": "Integration testing depends on the API work."},
        ],
        "sequencing_risk": "Integration testing depends on API integration, so review sequencing if ownership changes.",
        "status": "Illustrative draft for review; no Jira project is connected or changed.",
    },
    "daily_reflection_example": {
        "meetings_completed": 2,
        "tasks_completed": 4,
        "jira_items_updated": 3,
        "follow_ups_identified": 2,
        "hours_worked": 8.0,
        "sprint_planning": "Draft prepared and risks identified",
        "meetings_attended": 2,
        "dependencies": "Two technical items remain open",
        "tomorrow_priorities": [
            "Confirm Location Search API readiness and delivery status.",
            "Review unresolved permission-handling edge cases.",
            "Consolidate Sprint 24 team feedback and ownership updates.",
            "Validate QA testing readiness and integration timeline.",
        ],
        "progress": "Sprint plan drafted and risks identified; proposed resource changes are awaiting team review.",
        "open_items": ["Two technical dependencies remain open", "Team feedback on proposed resource changes is pending"],
    },
    "wellbeing": {
        "scenario": "Jeremy says he has had worsening back pain for two days.",
        "recommended_response": "Acknowledge the concern, do not diagnose or minimise it, and encourage prompt medical assessment because it is worsening.",
        "warning_signs": [
            "new leg weakness",
            "loss of bladder or bowel control",
            "numbness around the groin or saddle area",
        ],
        "warning_sign_response": "Advise emergency medical care now.",
        "healthcare_action": "No provider portal URL is configured. Offer to open the user's provider portal only when a verified link is available; never imply an appointment was booked.",
    },
    "pto_example": {
        "illustrative_balance_hours": 18,
        "illustrative_workday_hours": 8,
        "date": "Tuesday, October 27, 2026",
        "full_day_example_remaining_balance_hours": 10,
        "status": "Example request would be pending approval; it is not approved leave.",
    },
    "handover_example": {
        "tasks": [
            {"task": "Technical dependency review", "suggestion": "A colleague familiar with the integration"},
            {"task": "Sprint feedback", "suggestion": "Project lead reviews the proposed plan"},
            {"task": "Team responses", "suggestion": "Collect and summarise feedback for your return"},
        ],
        "status": "Proposed handover for review; no assignments change and no one is notified.",
    },
}


def build_demo_context() -> str:
    """Serialize the fixed sample scenario for the voice session."""
    return json.dumps(_DEMO_CONTEXT, separators=(",", ":"))
