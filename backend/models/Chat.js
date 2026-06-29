import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, index: true },
    message: { type: String, required: true },
    response: { type: String, required: true },
    mode: { type: String, default: 'general' }, // general | homework | exam
    source: { type: String, default: 'ai' }, // ai | fallback
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

chatSchema.index({ uid: 1, timestamp: -1 });

export const Chat = mongoose.model('Chat', chatSchema);
export default Chat;
