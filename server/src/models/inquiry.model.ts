import mongoose, { Document, Schema } from 'mongoose';

export type InquiryStatus = 'new' | 'read' | 'replied' | 'archived';

export interface IInquiry extends Document {
  name: string;
  email: string;
  intent: string;
  subject: string;
  message: string;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    intent: {
      type: String,
      default: 'General',
      trim: true,
    },
    subject: {
      type: String,
      default: '',
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['new', 'read', 'replied', 'archived'],
      default: 'new',
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Inquiry = mongoose.model<IInquiry>('Inquiry', inquirySchema);
