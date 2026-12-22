package gr.rtlan.schedule.info.domain;

import jakarta.persistence.*;
import java.time.Instant;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "fruits_and_vegetables_seasons")
@EntityListeners(AuditingEntityListener.class)
public class FruitsAndVegetablesSeason {

    @Id
    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "name_gr", nullable = false, length = 100)
    private String nameGr;

    @Column(name = "emoji", length = 10)
    private String emoji;

    @Column(name = "season_start_date", nullable = false)
    private Instant seasonStartDate;

    @Column(name = "season_end_date", nullable = false)
    private Instant seasonEndDate;

    @Column(name = "type", length = 50)
    private String type;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
