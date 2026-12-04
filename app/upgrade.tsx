import { useLocalSearchParams } from 'expo-router';

import { UpgradeScreen } from '@/features/upgrade/UpgradeScreen';

export default function UpgradeRoute() {
  const { target } = useLocalSearchParams<{ target?: string }>();
  return <UpgradeScreen key={target ?? 'workshop'} initialTarget={target} />;
}
