'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { searchKakaoPlaces } from '@/shared/sdk/kakaoMap';

const SEARCH_DELAY = 300;

export const usePlaceSearch = () => {
  const [input, setInput] = useState('');
  const [submittedKeyword, setSubmittedKeyword] = useState('');
  const trimmedInput = input.trim();
  // 검색어를 지우면 디바운스를 기다리지 않고 결과도 바로 비웁니다.
  const keyword = trimmedInput ? submittedKeyword : '';

  useEffect(() => {
    const timer = window.setTimeout(() => setSubmittedKeyword(trimmedInput), SEARCH_DELAY);
    return () => window.clearTimeout(timer);
  }, [trimmedInput]);

  const { data, isError, isFetching } = useQuery({
    queryKey: ['kakao-places', keyword],
    queryFn: () => searchKakaoPlaces(keyword),
    enabled: Boolean(keyword),
    retry: false,
  });
  const places = data ?? [];

  return {
    input,
    places,
    isSearching: isFetching,
    // 0건과 오류는 같은 문구로 직접 입력을 안내합니다.
    hasNoResult: !isFetching && (isError || data?.length === 0),
    handleInputChange: setInput,
    handleSubmit: () => setSubmittedKeyword(trimmedInput),
    handleClear: () => {
      setInput('');
      setSubmittedKeyword('');
    },
  };
};
