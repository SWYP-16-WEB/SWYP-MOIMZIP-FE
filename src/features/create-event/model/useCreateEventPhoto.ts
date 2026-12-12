'use client';

import { useAtomValue, useSetAtom } from 'jotai';

import { createEventPhotoAtom, selectCreateEventPhotoAtom } from './createEventPhotoAtoms';

export const useCreateEventPhoto = () => ({
  photo: useAtomValue(createEventPhotoAtom),
  selectPhoto: useSetAtom(selectCreateEventPhotoAtom),
});
