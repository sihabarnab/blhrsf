import { CommitteeMember } from '../types';

export const getMemberCode = (member: CommitteeMember): string => {
  return member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`;
};

export const getMemberVerificationUrl = (memberId: string): string => {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/?member=${encodeURIComponent(memberId)}`;
  }
  return `https://blhrsf.bd/?member=${encodeURIComponent(memberId)}`;
};
