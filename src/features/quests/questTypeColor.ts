import type { QuestType } from '@/domain/types';
import type { GameColors } from '@/theme/tokens';

export function questTypeColor(questType: QuestType, colors: GameColors): string {
  switch (questType) {
    case 'main':
      return colors.goldBright;
    case 'side':
      return colors.parchmentDim;
    case 'daily':
      return colors.sage;
    case 'weekly':
      return colors.gold;
  }
}
