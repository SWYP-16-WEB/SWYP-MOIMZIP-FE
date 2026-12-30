/**
 * ⚠️ 자동 생성된 파일입니다. 직접 수정하지 말고 `pnpm generate:api`로 다시 만듭니다.
 * 서버 OpenAPI 문서의 계약을 그대로 옮긴 것으로, null 여부는 표시되지 않습니다.
 * 화면에서 쓰는 도메인 타입은 entities/<도메인>/model에서 API 명세 기준(`| null`)으로 다시 정의합니다.
 */

export type AddItemData = ChecklistItemResponse;

export interface ApiErrorResponse {
  code?: string;
  errors?: InvalidField[];
  message?: string;
}

export type ChangeDoneData = ChecklistItemResponse;

export interface ChecklistGenerateRequest {
  /**
   * @minLength 0
   * @maxLength 30
   */
  customEventType?: string;
  /** @format date-time */
  eventAt?: string;
  eventType:
    | 'BIRTHDAY'
    | 'HOUSE_PARTY'
    | 'GRADUATION'
    | 'BRIDAL_SHOWER'
    | 'CLUB'
    | 'FAREWELL_WELCOME'
    | 'FIRST_BIRTHDAY'
    | 'STUDY_SEMINAR'
    | 'RECITAL'
    | 'YEAR_END_PARTY'
    | 'CHRISTMAS_PARTY'
    | 'CUSTOM';
  /**
   * @minLength 0
   * @maxLength 30
   */
  place?: string;
  /**
   * @minLength 0
   * @maxLength 16
   */
  title: string;
}

export interface ChecklistGenerateResponse {
  items?: Item[];
}

export interface ChecklistItemDoneRequest {
  isDone: boolean;
}

export interface ChecklistItemResponse {
  content?: string;
  isDone?: boolean;
  /** @format int64 */
  itemId?: number;
  memo?: string;
  purchaseUrl?: string;
}

export interface ChecklistItemWriteRequest {
  /**
   * @minLength 0
   * @maxLength 22
   */
  content: string;
  /**
   * @minLength 0
   * @maxLength 22
   */
  memo?: string;
  /**
   * @minLength 0
   * @maxLength 2000
   * @pattern (?s)https?://.*
   */
  purchaseUrl?: string;
}

export interface ChecklistResponse {
  items?: ChecklistItemResponse[];
}

export type CreateData = EventCreateResponse;

export type CreateRsvpData = void;

export type DeleteItemData = void;

export interface EventChecklistItemRequest {
  /**
   * @minLength 0
   * @maxLength 22
   */
  content: string;
  isDone?: boolean;
  /**
   * @minLength 0
   * @maxLength 22
   */
  memo?: string;
  /**
   * @minLength 0
   * @maxLength 2000
   * @pattern (?s)https?://.*
   */
  purchaseUrl?: string;
}

export interface EventCreateRequest {
  /**
   * @maxItems 50
   * @minItems 0
   */
  checklistItems?: EventChecklistItemRequest[];
  /**
   * @minLength 0
   * @maxLength 30
   */
  customEventType?: string;
  /** @format date-time */
  eventAt: string;
  eventType:
    | 'BIRTHDAY'
    | 'HOUSE_PARTY'
    | 'GRADUATION'
    | 'BRIDAL_SHOWER'
    | 'CLUB'
    | 'FAREWELL_WELCOME'
    | 'FIRST_BIRTHDAY'
    | 'STUDY_SEMINAR'
    | 'RECITAL'
    | 'YEAR_END_PARTY'
    | 'CHRISTMAS_PARTY'
    | 'CUSTOM';
  /** @exclusiveMin 0 */
  fee?: number;
  photoKey?: string;
  /**
   * @minLength 0
   * @maxLength 30
   */
  place: string;
  reminder?: ReminderWriteRequest;
  /** @format date */
  rsvpDeadline?: string;
  /**
   * @minLength 0
   * @maxLength 40
   */
  settlementInfo?: string;
  settlementReminder?: ReminderWriteRequest;
  /**
   * @minLength 0
   * @maxLength 16
   */
  title: string;
}

export interface EventCreateResponse {
  /** @format int64 */
  eventId?: number;
  hostCode?: string;
  shareCode?: string;
}

export interface EventUpdateRequest {
  /** @format date-time */
  eventAt: string;
  /** @exclusiveMin 0 */
  fee?: number;
  photoKey?: string;
  /**
   * @minLength 0
   * @maxLength 30
   */
  place: string;
  /** @format date */
  rsvpDeadline?: string;
  /**
   * @minLength 0
   * @maxLength 40
   */
  settlementInfo?: string;
  /**
   * @minLength 0
   * @maxLength 16
   */
  title: string;
}

export type GenerateData = ChecklistGenerateResponse;

export type GenerateForEventData = ChecklistResponse;

export type Get1Data = ReminderResponse;

export type GetByHostCodeData = ReminderResponse;

export type GetChecklistData = ChecklistResponse;

export type GetData = ReminderResponse;

export type GetEventData = MyEventDetailResponse;

export type GetEventsData = MyEventsResponse;

export type GetInvitationData = InvitationResponse;

export type GetProfileData = UserProfileResponse;

export type GetRsvps1Data = RsvpSummaryResponse;

export type GetRsvpsData = RsvpSummaryResponse;

export interface ImageUploadRequest {
  /** @minLength 1 */
  contentType: string;
  /** @exclusiveMin 0 */
  size: number;
}

export interface ImageUploadResponse {
  photoKey?: string;
  photoUrl?: string;
  uploadUrl?: string;
}

export interface InvalidField {
  field?: string;
  message?: string;
}

export interface InvitationResponse {
  customEventType?: string;
  edited?: boolean;
  /** @format date-time */
  eventAt?: string;
  eventType?:
    | 'BIRTHDAY'
    | 'HOUSE_PARTY'
    | 'GRADUATION'
    | 'BRIDAL_SHOWER'
    | 'CLUB'
    | 'FAREWELL_WELCOME'
    | 'FIRST_BIRTHDAY'
    | 'STUDY_SEMINAR'
    | 'RECITAL'
    | 'YEAR_END_PARTY'
    | 'CHRISTMAS_PARTY'
    | 'CUSTOM';
  /** @format int32 */
  fee?: number;
  photoUrl?: string;
  place?: string;
  /** @format date */
  rsvpDeadline?: string;
  rsvpOpen?: boolean;
  settlementInfo?: string;
  title?: string;
}

export type IssueUploadUrlData = ImageUploadResponse;

export interface Item {
  content?: string;
}

export interface MyEventDetailResponse {
  /** @format int64 */
  attendingCount?: number;
  customEventType?: string;
  edited?: boolean;
  /** @format date-time */
  eventAt?: string;
  /** @format int64 */
  eventId?: number;
  eventType?:
    | 'BIRTHDAY'
    | 'HOUSE_PARTY'
    | 'GRADUATION'
    | 'BRIDAL_SHOWER'
    | 'CLUB'
    | 'FAREWELL_WELCOME'
    | 'FIRST_BIRTHDAY'
    | 'STUDY_SEMINAR'
    | 'RECITAL'
    | 'YEAR_END_PARTY'
    | 'CHRISTMAS_PARTY'
    | 'CUSTOM';
  /** @format int32 */
  fee?: number;
  photoKey?: string;
  photoUrl?: string;
  place?: string;
  /** @format date */
  rsvpDeadline?: string;
  settlementInfo?: string;
  settlementReminderStatus?: 'NONE' | 'PENDING' | 'SENT';
  shareCode?: string;
  status?: 'IN_PROGRESS' | 'DONE';
  title?: string;
}

export interface MyEventResponse {
  customEventType?: string;
  /** @format date-time */
  eventAt?: string;
  /** @format int64 */
  eventId?: number;
  eventType?:
    | 'BIRTHDAY'
    | 'HOUSE_PARTY'
    | 'GRADUATION'
    | 'BRIDAL_SHOWER'
    | 'CLUB'
    | 'FAREWELL_WELCOME'
    | 'FIRST_BIRTHDAY'
    | 'STUDY_SEMINAR'
    | 'RECITAL'
    | 'YEAR_END_PARTY'
    | 'CHRISTMAS_PARTY'
    | 'CUSTOM';
  settlementReminderStatus?: 'NONE' | 'PENDING' | 'SENT';
  status?: 'IN_PROGRESS' | 'DONE';
  title?: string;
}

export interface MyEventsResponse {
  hasNext?: boolean;
  items?: MyEventResponse[];
}

export type Put1Data = ReminderResponse;

export type PutByHostCodeData = ReminderResponse;

export type PutData = ReminderResponse;

export interface ReminderResponse {
  message?: string;
  /** @format date-time */
  reminderAt?: string;
  title?: string;
}

export interface ReminderWriteRequest {
  /**
   * @minLength 0
   * @maxLength 81
   */
  message: string;
  /** @format date-time */
  reminderAt: string;
  /**
   * @minLength 0
   * @maxLength 28
   */
  title: string;
}

export interface RsvpCreateRequest {
  attendance: 'ATTENDING' | 'DECLINED';
  /**
   * @format email
   * @minLength 0
   * @maxLength 80
   */
  email?: string;
  /**
   * @minLength 0
   * @maxLength 20
   */
  name: string;
}

export interface RsvpResponse {
  attendance?: 'ATTENDING' | 'DECLINED';
  email?: string;
  name?: string;
  /** @format date-time */
  respondedAt?: string;
  /** @format int64 */
  rsvpId?: number;
}

export interface RsvpSummaryResponse {
  /** @format int64 */
  attendingCount?: number;
  /** @format int64 */
  declinedCount?: number;
  /** @format date-time */
  eventAt?: string;
  reminderStatus?: 'NONE' | 'PENDING' | 'SENT';
  rsvps?: RsvpResponse[];
  title?: string;
}

export type UpdateData = MyEventDetailResponse;

export type UpdateItemData = ChecklistItemResponse;

export type UpdateProfileData = UserProfileResponse;

export interface UserProfileResponse {
  email?: string;
  nickname?: string;
  profileImageUrl?: string;
  settlementInfo?: string;
}

export interface UserProfileUpdateRequest {
  /**
   * @format email
   * @minLength 0
   * @maxLength 80
   */
  email?: string;
  /**
   * @minLength 0
   * @maxLength 30
   */
  nickname: string;
  /**
   * @minLength 0
   * @maxLength 40
   */
  settlementInfo?: string;
}

export type V1AuthLogoutCreateData = void;

export type WithdrawData = void;
