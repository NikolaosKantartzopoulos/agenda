package gr.rtlan.schedule.recipes.domain;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "recipes")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Recipe {

    @Id
    @GeneratedValue
    @Column(name = "recipe_id", nullable = false, updatable = false)
    private UUID recipeId;

    @Column(name = "team_id", nullable = false)
    private UUID teamId;

    @Column(name = "title", nullable = false, length = 64)
    private String title;

    @Column(name = "ingredients")
    private String ingredients;

    @Column(name = "method")
    private String method;

    @Column(name = "emoji", length = 8)
    private String emoji;

    @Column(name = "favorite", nullable = false)
    @Builder.Default
    private boolean favorite = false;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
