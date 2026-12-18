import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IVisitorEvent extends Document {
  visitorId?: Types.ObjectId;
  sessionId: string;
  eventType: string;
  path: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const visitorEventSchema = new Schema<IVisitorEvent>(
  {
    visitorId: {
      type: Schema.Types.ObjectId,
      ref: 'VisitorVisit',
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    eventType: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    path: {
      type: String,
      default: '/',
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

visitorEventSchema.index({ eventType: 1, createdAt: -1 });

export const VisitorEvent = mongoose.model<IVisitorEvent>(
  'VisitorEvent',
  visitorEventSchema
);
