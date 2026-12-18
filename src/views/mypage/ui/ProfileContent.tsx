import type { ReactNode } from 'react';
import { useId } from 'react';

import { useAuth } from '@/entities/user';
import defaultProfileImage from '@/shared/assets/images/default-profile.png';
import { ImageBox } from '@/shared/ui';

interface ProfileContentProps {
  children: ReactNode;
}

// 5-3 조회·수정 화면의 공통 본문: 프로필 사진(읽기 전용)과 기본정보 칸 목록
// 카카오 프로필 사진(API-12 profileImageUrl)을 보여주고, 없으면(null) 기본 실루엣을 보여줍니다.
// 사진·기본정보 제목·칸 사이는 모두 3rem입니다. 제목은 Figma Header_2처럼 5rem 높이 안에서 세로 가운데에 둡니다.
export const ProfileContent = ({ children }: ProfileContentProps) => {
  const headingId = useId();
  const { user } = useAuth();

  return (
    <div className='flex flex-col gap-[3rem]'>
      <ImageBox
        alt='프로필 사진'
        src={user?.profileImageUrl}
        fallbackSrc={defaultProfileImage}
        loading='eager'
        className='self-center'
      />
      <section aria-labelledby={headingId} className='flex flex-col gap-[3rem]'>
        <h2 id={headingId} className='flex min-h-[5rem] items-center title-b-24'>
          기본정보
        </h2>
        <div className='flex flex-col gap-[3rem]'>{children}</div>
      </section>
    </div>
  );
};
