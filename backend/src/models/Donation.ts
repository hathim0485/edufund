import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IDonation extends Document {
  campaignId: Types.ObjectId;
  donorId: Types.ObjectId;
  studentName: string;
  amountINR: number;
  amountETH: number;
  timestamp: Date;
  txHash: string;
  from: string;
  to: string;
}

const donationSchema = new Schema<IDonation>({
  campaignId: { type: Schema.Types.ObjectId, ref: 'Campaign', required: true },
  donorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },
  amountINR: { type: Number, required: true },
  amountETH: { type: Number, required: true },
  timestamp: { type: Date, required: true, default: Date.now },
  txHash: { type: String, required: true },
  from: { type: String, required: true },
  to: { type: String, required: true }
});

export const Donation = mongoose.model<IDonation>('Donation', donationSchema);

