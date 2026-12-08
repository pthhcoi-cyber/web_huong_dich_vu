package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "notification_logs")
public class NotificationEntity {
    @Id
    @Column(length = 64)
    private String messageId;

    @Column(nullable = false, length = 32)
    private String channel;

    @Column(nullable = false, length = 128)
    private String recipient;

    @Column(length = 256)
    private String title;

    @Column(length = 1024)
    private String message;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(length = 64)
    private String deliveredAt;

    public NotificationEntity() {
    }

    public NotificationEntity(String messageId, String channel, String recipient, String title, String message, String status, String deliveredAt) {
        this.messageId = messageId;
        this.channel = channel;
        this.recipient = recipient;
        this.title = title;
        this.message = message;
        this.status = status;
        this.deliveredAt = deliveredAt;
    }

    public String getMessageId() { return messageId; }
    public void setMessageId(String messageId) { this.messageId = messageId; }
    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }
    public String getRecipient() { return recipient; }
    public void setRecipient(String recipient) { this.recipient = recipient; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getDeliveredAt() { return deliveredAt; }
    public void setDeliveredAt(String deliveredAt) { this.deliveredAt = deliveredAt; }
}
