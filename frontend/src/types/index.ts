import type { ProjectFeature } from '@/data/projectFeature'
import type { FieldDataType } from '@/api/tables'
export interface Document {
  id: number
  title: string
  // The document's name in its URL, unique within its folder (hierarchical
  // URLs); optional because only the Space payload and documents API send it.
  slug?: string | null
  doc_type: 'document' | 'spreadsheet' | 'table' | 'file'
  folder_id: number
  // Who made the file; the "owner" shown and filtered on the All files page.
  created_by_id?: number
  // For doc_type 'file': the uploaded file.
  file?: { url: string; filename: string; content_type: string; byte_size: number } | null
  initiative_id?: number | null
  parent_feature_id?: number | null
  feature_status?: FeatureStatus | null
  feature_owner_id?: number | null
  epic_id?: number | null
  milestone_id?: number | null
  pinned: boolean
  created_at: string
  updated_at: string
  content_updated_at: string | null
  content?: Record<string, unknown> | null
}

// A document a link points at, as GET /api/v1/documents/link_targets answers: it
// exists, and these are its headings (docs/features/heading_links.md).
export interface DocumentLinkTarget {
  id: number
  doc_type: Document['doc_type']
  headings: { id: string | null; text: string; level: number }[]
}

export type FolderKind = 'folder' | 'project' | 'feature'
export type FeatureStatus = 'planned' | 'active' | 'done'
export type ProjectStatus = 'planned' | 'active' | 'on_hold' | 'done'
// How a folder's Gantt reacts to dependency links when a task is rescheduled.
export type DependencyMode = 'none' | 'strict' | 'flexible'

export interface Folder {
  id: number
  name: string
  // The folder's name in its URL, unique within its parent; null for the Root.
  slug?: string | null
  // A project is a folder of docs listed on the Projects screen.
  kind: FolderKind
  // A project's icon name (see PROJECT_ICONS), and an uploaded image shown instead when set.
  icon?: string | null
  image_url?: string | null
  dependency_mode?: DependencyMode
  // Project details (kind: project)
  owner_id?: number | null
  project_status?: ProjectStatus
  start_date?: string | null
  target_date?: string | null
  description?: string | null
  parent_id: number | null
  // A document in this folder shown when the folder is opened.
  home_document_id?: number | null
  root?: boolean
  position: number
  pinned: boolean
  archived: boolean
  archived_at: string | null
  children: Folder[]
  documents: Document[]
  // Whether this folder (directly, or one of its own documents) has any
  // tasks/events — drives the sidebar's indicator icons. See
  // WorkspacesController#show / FolderBlueprint.
  has_tasks: boolean
  has_events: boolean
  // A project's pages (data/projectFeature.ts); null or absent shows every page.
  features?: ProjectFeature[] | null
}

// A folder as listed for choosing where to put something in a Space: the
// flat list from GET /api/v1/workspaces/:id/folders, without contents.
export type SpaceFolder = Pick<Folder, 'id' | 'name' | 'parent_id' | 'position' | 'root'> & Partial<Pick<Folder, 'kind'>>

export type WorkspaceRole = 'viewer' | 'member' | 'admin' | 'owner'

// A workspace the signed-in user belongs to; `role` is their role in it.
export interface WorkspaceSummary {
  id: number
  name: string
  personal: boolean
  role: WorkspaceRole | null
  // Like a product's: an icon name or emoji, and an uploaded image shown instead when set.
  icon?: string | null
  image_url?: string | null
}

export interface Workspace extends WorkspaceSummary {
  root_folder_id?: number
  // More than one person can open it (members or teams), so its projects are shared.
  shared?: boolean
  folders: Folder[]
}

export interface WorkspaceMember {
  id: number
  role: WorkspaceRole
  user_id: number
  // Hours this person can work in a week (resource planning compares allocations with it).
  weekly_capacity_hours: number
  user: { id: number; name: string; email: string }
}

// A person's planned time on a project (a folder with kind "project"). No
// start means already under way; no end means ongoing.
export interface ResourceAllocation {
  id: number
  user_id: number
  folder_id: number
  hours_per_week: number
  start_date: string | null
  end_date: string | null
  created_at: string
  updated_at: string
}

// The fixed set every task is in. A board can call each one something else
// and colour it (see TaskStatusSetting), but a task is always one of these.
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done' | 'backlog'
export type TaskStatusColor = 'gray' | 'blue' | 'yellow' | 'green' | 'orange' | 'red' | 'purple'

// One board's label and/or colour for one status. folder_id null is the Space
// default; a folder's rows apply to its board and the folders nested in it.
export interface TaskStatusSetting {
  id: number
  folder_id: number | null
  status: TaskStatus
  label: string | null
  color: TaskStatusColor | null
}

export type TaskPriority = 'none' | 'low' | 'medium' | 'high' | 'urgent'

export type TaskKind = 'task' | 'bug' | 'story'

export interface WorkspaceInvitation {
  id: number
  email: string
  role: WorkspaceRole
  token: string
  created_at: string
}

export interface Task {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  kind?: TaskKind
  start_date?: string | null
  due_date: string | null
  position: number
  document_id: number
  assignee_id: number | null
  // Auto fields the server fills in (docs/features/task_auto_fields.md). Tasks
  // made before creators were recorded have no creator.
  created_by_id?: number | null
  created_by_name?: string | null
  created_at?: string
  updated_at?: string
  logged_minutes?: number
  timer_entry_id?: number | null
  timer_started_at?: string | null
  assignee_ids?: number[]
  watcher_ids?: number[]
  milestone_id?: number | null
  epic_id: number | null
  sprint_id?: number | null
  parent_id: number | null
  folder_id: number | null
  priority?: TaskPriority
  estimate_hours?: number | null
  story_points?: number | null
  actual_story_points?: number | null
  recurrence?: string | null
  recurrence_from?: 'schedule' | 'completion'
  document?: Document
  // Ids of the uploaded files (file items) attached to the task, in the order
  // they were attached. Only the task list and the attach calls include them.
  file_ids?: number[]
  // Values of the Space's custom task fields, keyed by field id; fields with
  // no value are absent. Only the task list endpoint includes them.
  field_values?: TaskFieldValues
}

// Custom task fields (Monday-style columns), defined once per Space: the five
// task kinds, or a Collection field type (see data/taskField.ts).
export type TaskFieldKind = 'tags' | 'dropdown' | 'checkbox' | 'rating' | 'vote'
export type TaskFieldType = TaskFieldKind | Exclude<FieldDataType, 'rating' | 'relation' | 'file' | 'files' | 'auto_number' | 'created_time' | 'updated_time' | 'mirror'>

export interface TaskField {
  id: number
  name: string
  field_type: TaskFieldType
  // The choices of a dropdown or select field; empty for every other kind.
  options: string[]
  // How a Collection type's values are shown (null is the type's default).
  display_format?: string | null
  // A formula field's formula, in the Collection formula language.
  formula?: string | null
}

// tags: labels. dropdown: the chosen label. checkbox: true. rating: 1 to 5.
// vote: the ids of the users who voted. A Collection type: its plain value.
export type TaskFieldValue = string | string[] | number | number[] | boolean
export type TaskFieldValues = Record<string, TaskFieldValue>

// Gantt link (PM-13): the successor waits on the predecessor.
export type DependencyKind = 'finish_to_start' | 'start_to_start' | 'finish_to_finish' | 'start_to_finish'

// A task as the other end of a link: enough to name it, date it and place it in
// a project (`folder_id` is its own folder, else its document's).
export interface TaskLink {
  id: number
  title: string
  status: TaskStatus
  start_date: string | null
  due_date: string | null
  folder_id: number | null
}

export interface TaskDependency {
  id: number
  predecessor_id: number
  successor_id: number
  kind: DependencyKind
  created_at: string
  // Both ends, as the server sends them with every link.
  predecessor?: TaskLink
  successor?: TaskLink
}

export interface QuipImport {
  id: number
  status: 'pending' | 'running' | 'completed' | 'failed'
  domain: string
  destination_folder_id: number | null
  folders_created: number
  documents_imported: number
  documents_failed: number
  error_message: string | null
  started_at: string | null
  finished_at: string | null
  created_at: string
}

export interface Epic {
  id: number
  title: string
  folder_id: number | null
  initiative_id: number | null
  milestone_id: number | null
  start_date: string | null
  target_date: string | null
  tasks_count: number
  done_tasks_count: number
  horizon: RoadmapHorizon | null
  // Order among the epics of one initiative (or milestone); see data/hierarchy.ts.
  position: number
  created_at: string
  updated_at: string
}

// Now / Next / Later column on the roadmap board. Null means "not placed by
// hand"; data/roadmap.ts derives a column from status and dates instead.
export type RoadmapHorizon = 'now' | 'next' | 'later'

export type PlanningStatus = 'planned' | 'active' | 'done'
export type MilestoneHealth = 'on_track' | 'at_risk' | 'off_track'

export interface Milestone {
  id: number
  title: string
  description: string | null
  target_date: string | null
  status: PlanningStatus
  owner_id: number | null
  folder_id: number | null
  tasks_count: number
  done_tasks_count: number
  epics_count: number
  initiatives_count: number
  percent: number
  health: MilestoneHealth
  created_at: string
  updated_at: string
}

export interface Initiative {
  id: number
  title: string
  description: string | null
  status: PlanningStatus
  owner_id: number | null
  milestone_id: number | null
  start_date: string | null
  target_date: string | null
  tasks_count: number
  done_tasks_count: number
  horizon: RoadmapHorizon | null
  // Order among the initiatives of one milestone; see data/hierarchy.ts.
  position: number
  health: MilestoneHealth
  created_at: string
  updated_at: string
}

// OKRs (PM-31). A key result with initiative_id takes its percent from that
// initiative's tasks; otherwise it measures current_value from start_value
// toward target_value. The server computes every percent.
export interface KeyResult {
  id: number
  objective_id: number
  title: string
  initiative_id: number | null
  start_value: number
  target_value: number | null
  current_value: number
  unit: string | null
  position: number
  percent: number
  created_at: string
  updated_at: string
}

export interface KeyResultCheckIn {
  id: number
  key_result_id: number
  value: number
  note: string | null
  author_name: string | null
  created_at: string
}

export interface Objective {
  id: number
  title: string
  description: string | null
  status: PlanningStatus
  owner_id: number | null
  start_date: string | null
  target_date: string | null
  percent: number
  score: number
  health: MilestoneHealth
  key_results: KeyResult[]
  created_at: string
  updated_at: string
}

// Orthogonal to Milestone/Initiative/Epic: a time-boxed slice of work, not
// a rollup level — start_date/end_date (not target_date), since a sprint
// genuinely ends on that date rather than aiming for it.
export interface Sprint {
  id: number
  title: string
  goal: string | null
  status: PlanningStatus
  owner_id: number | null
  start_date: string | null
  end_date: string | null
  tasks_count: number
  done_tasks_count: number
  created_at: string
  updated_at: string
}

export interface WorkspaceEvent {
  id: number
  title: string
  description: string | null
  date: string
  start_time: string | null
  end_time: string | null
  event_type: 'deadline' | 'milestone'
  folder_id: number | null
  tasks: Task[]
  created_at: string
  updated_at: string
}

// FoldersController#contents — one folder's page in one request. `folders` and
// `documents` are the ones directly inside it (one level, not everything
// nested); `tasks`, `events` and `epics` roll up the folder and every
// subfolder nested under it.
export interface FolderContents {
  folder: Folder
  folders: Folder[]
  documents: Document[]
  tasks: Task[]
  events: WorkspaceEvent[]
  epics: Epic[]
}

// Project intake: a member asks for a project; an admin or owner approves it
// (which creates the project folder, project_id) or declines it with a reason.
export type ProjectRequestStatus = 'pending' | 'approved' | 'declined'
export type ProjectRequestPriority = 'low' | 'medium' | 'high'

export interface ProjectRequest {
  id: number
  name: string
  description: string | null
  justification: string | null
  priority: ProjectRequestPriority
  status: ProjectRequestStatus
  start_date: string | null
  target_date: string | null
  decision_note: string | null
  decided_at: string | null
  project_id: number | null
  requested_by_id: number | null
  requested_by_name: string | null
  decided_by_id: number | null
  decided_by_name: string | null
  created_at: string
  updated_at: string
}
// An idea or feature request; promoting it creates an epic or initiative.
export type IdeaStatus = 'open' | 'promoted' | 'declined'
export interface Idea {
  id: number
  title: string
  description: string | null
  status: IdeaStatus
  promoted_type: 'Epic' | 'Initiative' | null
  promoted_id: number | null
  submitted_by_id: number | null
  submitted_by_name: string | null
  created_at: string
  updated_at: string
}
// Intermediate Objectives Map: one goal, critical success factors under it,
// necessary conditions under those. progress is 0-100 or null when unmeasured.
export type IoNodeKind = 'goal' | 'csf' | 'nc'
export interface IoNode {
  id: number
  parent_id: number | null
  kind: IoNodeKind
  title: string
  description: string | null
  position: number
  objective_id: number | null
  initiative_id: number | null
  progress: number | null
}

// One status transition of a task; from_status is null for the creation row.
export interface TaskStatusChange {
  id: number
  from_status: Task['status'] | null
  to_status: Task['status']
  changed_by_name: string | null
  created_at: string
}

// One feature in a folder's rollup: nested by `depth`, with task counts that
// include its sub-features. status_derived is true when it wasn't set by hand.
export interface FeatureRow {
  id: number
  title: string
  folder_id: number
  parent_feature_id: number | null
  owner_id: number | null
  owner_name: string | null
  epic_id: number | null
  milestone_id: number | null
  depth: number
  tasks_count: number
  done_tasks_count: number
  percent: number
  status: FeatureStatus
  status_derived: boolean
}

// A named snapshot of a folder's planned task dates (Gantt planned vs. actual).
export interface Baseline {
  id: number
  name: string
  folder_id: number
  created_at: string
  tasks: { task_id: number; start_date: string | null; due_date: string }[]
}

// One project in the portfolio table.
export interface PortfolioRow {
  id: number
  name: string
  owner_id: number | null
  owner_name: string | null
  project_status: ProjectStatus
  start_date: string | null
  target_date: string | null
  tasks_count: number
  done_tasks_count: number
  percent: number
  health: MilestoneHealth
}

// An item in the signed-in person's inbox.
export interface AppNotification {
  id: number
  kind: string
  title: string
  body: string | null
  subject_type: string | null
  subject_id: number | null
  workspace_id: number
  read_at: string | null
  created_at: string
}

// Send to agent: a document, folder or task handed to an outside agent
// (docs/features/ai_workers.md).
export type HandoffSubject = 'document' | 'folder' | 'task'

export interface AgentHandoff {
  id: number
  subject_type: string
  subject_id: number
  agent_name: string
  instruction: string | null
  prompt: string
  // sent until the agent first uses its token, working after, closed once the token is revoked.
  status: 'sent' | 'working' | 'closed'
  sent_by_name: string | null
  created_at: string
}

// What sending returns: the handoff plus the token (shown once) and the MCP URL.
export interface NewAgentHandoff extends AgentHandoff {
  token: string
  mcp_url: string
}
