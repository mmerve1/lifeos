import React from 'react';
import {
  Briefcase,
  GraduationCap,
  Wallet,
  HeartPulse,
  BookOpen,
  Users,
  Compass,
  Sparkles,
} from 'lucide-react-native';

interface SpaceIconProps {
  category: string;
  size?: number;
  color?: string;
}

export const SpaceIcon: React.FC<SpaceIconProps> = ({
  category,
  size = 20,
  color = '#8FA2FF',
}) => {
  const props = { size, color, strokeWidth: 2.1 };
  switch (category) {
    case 'career':
      return <Briefcase {...props} />;
    case 'academic':
      return <GraduationCap {...props} />;
    case 'finance':
      return <Wallet {...props} />;
    case 'health':
      return <HeartPulse {...props} />;
    case 'learning':
      return <BookOpen {...props} />;
    case 'social':
      return <Users {...props} />;
    case 'ai':
      return <Sparkles {...props} />;
    case 'personal':
    default:
      return <Compass {...props} />;
  }
};
