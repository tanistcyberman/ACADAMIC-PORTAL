export type ComplaintStatus = 'PENDING' | 'RESOLVED';

export class Complaint {
  constructor(
    public readonly id: string,
    public readonly studentId: string,
    public readonly subject: string,
    public readonly message: string,
    public readonly courseId: string | null = null,
    public reply: string | null = null,
    public status: ComplaintStatus = 'PENDING',
    public repliedBy: string | null = null,
    public repliedAt: Date | null = null,
    public readonly createdAt: Date = new Date(),
    public studentName?: string,
    public studentNameAmharic?: string,
    public studentCode?: string,
    public courseName?: string,
    public courseNameAmharic?: string
  ) {}

  public addReply(replyText: string, adminId: string): void {
    this.reply = replyText;
    this.status = 'RESOLVED';
    this.repliedBy = adminId;
    this.repliedAt = new Date();
  }
}
