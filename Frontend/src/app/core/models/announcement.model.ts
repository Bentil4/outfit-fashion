export type AnnouncementChannel = 'polite' | 'assertive';

export interface ChannelState {
  readonly lastText: string;
  readonly lastWrittenAt: number;
}
