import mongoose, { Document, Schema } from 'mongoose';

export type DeviceCategory = 'Desktop' | 'Mobile' | 'Tablet' | 'Bot';

export interface IVisitorVisit extends Document {
  sessionId: string;
  ip: string;
  country: string;
  region: string;
  city: string;
  timezone: string;
  browser: string;
  os: string;
  deviceType: DeviceCategory;
  referrer: string;
  screenResolution: string;
  language: string;
  isBot: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const visitorVisitSchema = new Schema<IVisitorVisit>(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    ip: {
      type: String,
      default: 'Unknown',
      index: true,
    },
    country: { type: String, default: 'Unknown' },
    region: { type: String, default: 'unknown' },
    city: { type: String, default: 'Unknown' },
    timezone: { type: String, default: 'unknown' },
    browser: { type: String, default: 'Unknown' },
    os: { type: String, default: 'Unknown' },
    deviceType: {
      type: String,
      enum: ['Desktop', 'Mobile', 'Tablet', 'Bot'],
      default: 'Desktop',
    },
    referrer: { type: String, default: 'Direct' },
    screenResolution: { type: String, default: '' },
    language: { type: String, default: '' },
    isBot: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

visitorVisitSchema.index({ isBot: 1, createdAt: -1 });

export const VisitorVisit = mongoose.model<IVisitorVisit>(
  'VisitorVisit',
  visitorVisitSchema
);
