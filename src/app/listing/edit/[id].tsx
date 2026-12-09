import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { ListingForm } from '@/components/listing-form';
import { Loading } from '@/components/ui';
import { friendlyError } from '@/data/errors';
import { listingRepository } from '@/data/firestore-repositories';
import type { Listing } from '@/data/models';

export default function EditListing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);

  useEffect(() => listingRepository.watchListing(id, setListing), [id]);

  if (listing === undefined) return <Loading />;
  if (listing === null) {
    router.back();
    return null;
  }

  return (
    <ListingForm
      initial={listing}
      submitLabel="Save changes"
      onSubmit={async (data) => {
        try {
          await listingRepository.update(id, data);
          router.back();
        } catch (e) {
          Alert.alert('Could not save', friendlyError(e));
        }
      }}
    />
  );
}
