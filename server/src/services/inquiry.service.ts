import { Inquiry, IInquiry, InquiryStatus } from '../models/inquiry.model';

export async function createInquiry(payload: Partial<IInquiry>): Promise<IInquiry> {
  try {
    if (!payload.name || !payload.email || !payload.message) {
      throw Object.assign(
        new Error('Name, email, and message are required'),
        { statusCode: 400 }
      );
    }

    return await Inquiry.create({
      name: payload.name,
      email: payload.email,
      intent: payload.intent || 'General',
      subject: payload.subject || '',
      message: payload.message,
    });
  } catch (error) {
    throw error;
  }
}

export async function listInquiries(status?: string): Promise<IInquiry[]> {
  try {
    const query = status && status !== 'all' ? { status } : {};
    return await Inquiry.find(query).sort({ createdAt: -1 });
  } catch (error) {
    throw error;
  }
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<IInquiry> {
  try {
    const updated = await Inquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) {
      throw Object.assign(new Error('Inquiry not found'), { statusCode: 404 });
    }
    return updated;
  } catch (error) {
    throw error;
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  try {
    const deleted = await Inquiry.findByIdAndDelete(id);
    if (!deleted) {
      throw Object.assign(new Error('Inquiry not found'), { statusCode: 404 });
    }
  } catch (error) {
    throw error;
  }
}
