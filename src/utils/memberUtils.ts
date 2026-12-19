import { CommitteeMember } from '../types';

export const getMemberCode = (member: CommitteeMember): string => {
  return member.memberCode || `BLHRSF-CEC-${member.rank.toString().padStart(3, '0')}`;
};

export const getUniversalHomeUrl = (): string => {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/`;
  }
  return 'https://blhrsf.bd/';
};

// Universal QR link for all members — always opens the website home page
export const getMemberVerificationUrl = (_memberId?: string): string => {
  return getUniversalHomeUrl();
};
