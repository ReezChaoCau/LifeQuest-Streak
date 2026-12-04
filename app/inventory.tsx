import { useLocalSearchParams } from 'expo-router';

import { InventoryScreen } from '@/features/inventory/InventoryScreen';

export default function InventoryRoute() {
  const { entry } = useLocalSearchParams<{ entry?: string }>();
  return <InventoryScreen key={entry ?? 'bag'} initialEntry={entry} />;
}
