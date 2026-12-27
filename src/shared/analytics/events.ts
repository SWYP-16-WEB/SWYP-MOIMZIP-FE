// PM 「GA4 맞춤 이벤트 추적 명세표」(총 10종)의 이벤트명과 매개변수입니다. 화면은 trackEvent로만 보냅니다.
// 개인정보(이름·이메일·계좌번호·모임 제목)는 보내지 않고, 입력 여부만 true/false로 보냅니다.

type UserType = 'light' | 'member';

export interface GaEventParams {
  // 1-1·5-1 [새 이벤트 만들기] 클릭
  click_create_event: { user_type: UserType };
  // 3-3 준비 옵션 선택 후 [다음] 클릭
  select_prep_option: { option_type: 'with_ai' | 'invite_only'; user_type: UserType };
  // 1-5 로그인 성공 후 /login/callback 복귀. 값은 entities/user의 LoginEntryPoint와 같습니다.
  complete_login: { entry_point: 'landing_1_1' | 'dashboard_4_2' | 'prep_3_3' };
  // 3-4 API-01 저장 성공(201) 후
  complete_event_creation: {
    user_type: UserType;
    // API-01 eventType enum 그대로 (BIRTHDAY, HOUSE_PARTY, ..., CUSTOM). 직접 입력한 유형 이름은 보내지 않습니다.
    event_type: string;
    has_photo: boolean;
    has_fee: boolean;
    has_account: boolean;
    has_remind: boolean;
    used_ai: boolean;
  };
  // 4-1·6-1 게스트 링크 [복사]·[공유하기] 클릭
  share_invitation: {
    share_method: 'copy_link' | 'kakao_share' | 'web_share';
    screen_name: '4-1' | '6-1';
    user_type: UserType;
  };
  // 4-1 관리 코드 [복사] 클릭 (P2)
  copy_host_code: { user_type: 'light' };
  // 2-1 초대장 진입 후 상태 판별
  view_invitation: { view_status: 'active' | 'closed' | 'already_responded' | 'expired' };
  // 2-1 API-07 저장 성공(201) 후
  submit_rsvp: { rsvp_status: 'attend' | 'decline'; has_email: boolean };
  // 2-3 리마인드 설정 저장 (P2). 참석 리마인드(행사 전)는 3-4·4-2, 정산 리마인드(행사 후)는 3-2B·1-3에서 진입합니다.
  save_reminder: { entry_point: '3-4' | '4-2' | '3-2B' | '1-3'; days_before: 7 | 3 | 1 | 0 };
  // AI 체크리스트 상호작용
  interact_checklist: {
    action_type:
      | 'check_toggle'
      | 'edit_item'
      | 'add_item'
      | 'delete_item'
      | 'naver_shopping'
      | 'open_saved_link';
    entry_point: 'creation_3_3' | 'detail_6_1';
  };
}

export type GaEventName = keyof GaEventParams;
