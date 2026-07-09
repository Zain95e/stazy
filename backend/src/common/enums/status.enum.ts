export enum HostelStatus {
  PENDING = 'pending_verification',
  ACTIVE = 'active',
  REJECTED = 'rejected',
}

export enum BookingStatus {
  PENDING = 'pending_approval',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

export enum UserVerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  SUSPENDED = 'suspended',
}
