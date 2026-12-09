import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { ListingForm } from '@/components/listing-form';
import { useProfile } from '@/context/auth';
import { friendlyError } from '@/data/errors';
import { listingRepository } from '@/data/firestore-repositories';

export default function Post() {
  const profile = useProfile();
  const [formKey, setFormKey] = useState(0); // remounting the form clears it after a post

  return (
    <ListingForm
      key={formKey}
      submitLabel="Publish listing"
      onSubmit={async (data) => {
        try {
          const id = await listingRepository.create(profile, data);
          setFormKey((k) => k + 1);
          router.push({ pathname: '/listing/[id]', params: { id } });
        } catch (e) {
          Alert.alert('Could not publish', friendlyError(e));
        }
      }}
    />
  );
}
