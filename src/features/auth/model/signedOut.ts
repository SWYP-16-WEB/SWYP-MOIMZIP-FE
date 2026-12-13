import { atom } from 'jotai';

// 로그아웃·탈퇴로 비회원이 된 탭인지 표시합니다. 회원 가드가 로그인 화면이 아니라 1-1로 보내는 데 씁니다.
// 다시 로그인하면 카카오 로그인 이동으로 페이지가 새로 열리므로 따로 되돌리지 않습니다.
export const signedOutAtom = atom(false);
