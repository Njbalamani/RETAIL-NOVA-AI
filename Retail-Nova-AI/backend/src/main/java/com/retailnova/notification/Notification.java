package com.retailnova.notification;
import com.retailnova.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification extends BaseEntity {
    @Column(nullable=false) private String type;
    @Column(nullable=false) private String severity; // INFO/WARNING/CRITICAL
    @Column(nullable=false) private String title;
    @Column(nullable=false, length=1000) private String message;
    private String refKey;
    @Column(nullable=false) private boolean readFlag;
}
