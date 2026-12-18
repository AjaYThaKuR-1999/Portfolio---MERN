import mongoose, { Document, Schema } from 'mongoose';

export interface IProfile extends Document {
  key: string;
  name: string;
  title: string;
  email: string;
  location: string;
  bio: string;
  avatarUrl: string;
  resumeUrl: string;
  socialLinks: {
    github: string;
    linkedin: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const profileSchema = new Schema<IProfile>(
  {
    key: {
      type: String,
      default: 'main',
      unique: true,
    },
    name: {
      type: String,
      default: 'Ajay Thakur',
      trim: true,
    },
    title: {
      type: String,
      default: 'Full-Stack Developer',
      trim: true,
    },
    email: {
      type: String,
      default: 'ajayrajput3355@gmail.com',
      trim: true,
    },
    location: {
      type: String,
      default: 'PAN India / Remote',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    resumeUrl: {
      type: String,
      default: '',
    },
    socialLinks: {
      github: {
        type: String,
        default: 'https://github.com/AjaYThaKuR-1999',
        trim: true,
      },
      linkedin: {
        type: String,
        default: 'https://www.linkedin.com/in/ajay-thakur-2000',
        trim: true,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Profile = mongoose.model<IProfile>('Profile', profileSchema);
