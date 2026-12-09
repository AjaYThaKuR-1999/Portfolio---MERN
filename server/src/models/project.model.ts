import mongoose, { Document, Schema, Types } from 'mongoose';

export type ProjectType = 'personal' | 'professional';
export type ProjectCategory =
  | 'Web Development'
  | 'Mobile App'
  | 'Web & Mobile App'
  | 'Backend Service & Algorithms';

export interface ILiveUrl {
  label: string;
  link: string;
}

export interface IProject extends Document {
  ownerId: Types.ObjectId;
  projectType: ProjectType;
  category: ProjectCategory;
  title: string;
  description: string;
  logo: string;
  images: string[];
  technologies: string[];
  liveUrls: ILiveUrl[];
  gitHubRepoLink: string;
  featured: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    projectType: {
      type: String,
      enum: ['personal', 'professional'],
      required: true,
    },
    category: {
      type: String,
      enum: [
        'Web Development',
        'Mobile App',
        'Web & Mobile App',
        'Backend Service & Algorithms',
      ],
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a title'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },
    logo: {
      type: String,
      default: '',
    },
    images: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      index: true,
      default: [],
    },
    liveUrls: [
      {
        label: { type: String, trim: true },
        link: { type: String, trim: true },
      },
    ],
    gitHubRepoLink: {
      type: String,
      default: '',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Project = mongoose.model<IProject>('Project', projectSchema);
