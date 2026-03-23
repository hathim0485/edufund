import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICampaign extends Document {
  ownerId: Types.ObjectId;
  studentName: string;
  courseName: string;
  collegeName: string;
  purpose: string;
  requiredAmountINR: number;
  requiredAmountETH: number;
  raisedAmountINR: number;
  raisedAmountETH: number;
  description: string;
  walletAddress: string;
  proofUrl: string;
  createdAt: Date;
}

const campaignSchema = new Schema<ICampaign>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    courseName: { type: String, required: true },
    collegeName: { type: String, required: true },
    purpose: { type: String, required: true },
    requiredAmountINR: { type: Number, required: true },
    requiredAmountETH: { type: Number, required: true },
    raisedAmountINR: { type: Number, required: true, default: 0 },
    raisedAmountETH: { type: Number, required: true, default: 0 },
    description: { type: String, required: true },
    walletAddress: { type: String, required: true },
    proofUrl: { type: String, required: true }
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: any) => {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
      }
    }
  }
);

export const Campaign = mongoose.model<ICampaign>('Campaign', campaignSchema);

